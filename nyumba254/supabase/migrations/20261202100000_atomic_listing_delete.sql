CREATE OR REPLACE FUNCTION public.delete_listing_atomic(p_listing_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_deleted_count integer;
BEGIN
  DELETE FROM public.listing_photos WHERE listing_id = p_listing_id;
  DELETE FROM public.enquiries WHERE listing_id = p_listing_id;
  DELETE FROM public.messages WHERE listing_id = p_listing_id;
  DELETE FROM public.unit_occupancy_log WHERE listing_id = p_listing_id;
  DELETE FROM public.listing_units WHERE listing_id = p_listing_id;
  DELETE FROM public.reviews WHERE listing_id = p_listing_id;
  DELETE FROM public.listings WHERE id = p_listing_id;

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  IF v_deleted_count = 0 THEN
    RAISE EXCEPTION 'Listing was not found or deletion is not permitted';
  END IF;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_listing_atomic(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_listing_atomic(uuid) TO authenticated;
