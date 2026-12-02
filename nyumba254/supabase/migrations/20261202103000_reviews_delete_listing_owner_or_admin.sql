CREATE POLICY reviews_delete_listing_owner_or_admin
ON public.reviews
FOR DELETE
TO authenticated
USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1
    FROM public.listings AS l
    WHERE l.id = reviews.listing_id
      AND l.seller_id = public.effective_seller_id()
  )
);
