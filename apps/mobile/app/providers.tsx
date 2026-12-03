/**
 * Mobile Providers
 */

import React, { useState, type ReactNode } from 'react';
import { SessionProvider } from '../lib/session';
import { ToastProvider } from '../components/Toast';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>{children}</ToastProvider>
    </SessionProvider>
  );
}