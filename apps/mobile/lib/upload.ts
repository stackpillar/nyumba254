/**
 * Upload helpers for React Native.
 * Supabase Storage's JS SDK accepts web File/Blob objects, so on native we
 * upload via the Storage REST API with a base64-decoded body instead.
 */

import * as FileSystem from 'expo-file-system';
import { getBrowserClient } from '@nyumba254/core';

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** base64 → Uint8Array (tiny decoder so the app needs no extra dependency). */
export function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const bufferLength = Math.floor((clean.length * 3) / 4);
  const bytes = new Uint8Array(bufferLength);

  let byteIndex = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = B64_CHARS.indexOf(clean[i]!);
    const c2 = B64_CHARS.indexOf(clean[i + 1]!);
    const c3 = B64_CHARS.indexOf(clean[i + 2]!);
    const c4 = B64_CHARS.indexOf(clean[i + 3]!);
    const triple = (c1 << 18) | (c2 << 12) | ((c3 | 0) << 6) | (c4 | 0);

    if (byteIndex < bufferLength) bytes[byteIndex++] = (triple >> 16) & 0xff;
    if (c3 !== -1 && byteIndex < bufferLength) bytes[byteIndex++] = (triple >> 8) & 0xff;
    if (c4 !== -1 && byteIndex < bufferLength) bytes[byteIndex++] = triple & 0xff;
  }

  return bytes;
}

const SUPABASE_URL = 'https://vliuuloyfhyxcsuchpss.supabase.co';

async function getAccessToken(): Promise<string> {
  const client = getBrowserClient();
  const { data } = await client.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('You need to be signed in to upload photos.');
  return token;
}

export interface UploadedPhoto {
  url: string;
  path: string;
}

/** Upload one image to a public bucket and return its public URL. */
export async function uploadImage(
  bucket: 'listing-photos' | 'verification-docs',
  path: string,
  uri: string,
  contentType = 'image/jpeg'
): Promise<UploadedPhoto> {
  const token = await getAccessToken();
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const body = base64ToUint8Array(base64);

  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURI(path)}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': contentType,
        'x-upsert': 'true',
      },
      body: body as any,
    }
  );

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Upload failed: ${text || response.status}`);
  }

  const { data } = getBrowserClient().storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

/** Upload a listing photo and record it in listing_photos. */
export async function uploadListingPhoto(
  listingId: string,
  uri: string,
  position: number,
  isCover = false
): Promise<string> {
  const fileName = `${listingId}/${Date.now()}-${position}.jpg`;
  const { url } = await uploadImage('listing-photos', fileName, uri);

  const client = getBrowserClient();
  await (client as any)
    .from('listing_photos')
    .insert({ listing_id: listingId, url, position, is_cover: isCover });

  return url;
}