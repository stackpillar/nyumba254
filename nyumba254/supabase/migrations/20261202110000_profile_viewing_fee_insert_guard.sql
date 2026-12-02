create or replace function public.protect_viewing_fee_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_id_verified boolean;
  v_requires_identity boolean;
  v_policy_version text;
  v_max integer;
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if tg_table_name = 'listing_viewing_fees' then
    if tg_op = 'UPDATE' and new.listing_id is distinct from old.listing_id then
      raise exception 'A listing viewing fee cannot be moved to another listing';
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.viewing_fee_blocked is true or new.viewing_fee_block_reason is not null then
      raise exception 'Viewing fee restrictions can only be changed by an administrator';
    end if;
    if new.viewing_fee_policy_version is not null
       or new.viewing_fee_policy_accepted_at is not null then
      if coalesce(current_setting('nyumba254.viewing_fee_policy_rpc', true), '') <> '1' then
        raise exception 'Accept the viewing fee policy through the policy acceptance flow';
      end if;
    end if;
  else
    if new.viewing_fee_policy_version is distinct from old.viewing_fee_policy_version
       or new.viewing_fee_policy_accepted_at is distinct from old.viewing_fee_policy_accepted_at then
      if coalesce(current_setting('nyumba254.viewing_fee_policy_rpc', true), '') <> '1' then
        raise exception 'Accept the viewing fee policy through the policy acceptance flow';
      end if;
    end if;

    if new.viewing_fee_blocked is distinct from old.viewing_fee_blocked
       or new.viewing_fee_block_reason is distinct from old.viewing_fee_block_reason then
      raise exception 'Viewing fee restrictions can only be changed by an administrator';
    end if;
  end if;

  if new.default_viewing_fee is not null and new.default_viewing_fee > 0 then
    select least(coalesce((s.value #>> '{}')::integer, 5000), 5000)
      into v_max
    from public.platform_settings s
    where s.key = 'viewing_fee_max';
    v_max := coalesce(v_max, 5000);
    if new.default_viewing_fee > v_max then
      raise exception 'Default viewing fee cannot exceed KES %', v_max;
    end if;
    select (p.verification_status = 'verified')
      into v_id_verified
    from public.profiles p where p.id = new.id;
    select coalesce((s.value #>> '{}')::boolean, true)
      into v_requires_identity
    from public.platform_settings s where s.key = 'viewing_fee_requires_identity';
    v_policy_version := public.current_viewing_fee_policy_version();
    if new.account_type is null or new.account_type not in ('agent', 'company') then
      raise exception 'Only Agent and Company accounts can set a viewing fee';
    end if;
    if new.viewing_fee_blocked is true then
      raise exception 'Your viewing fee privilege is currently paused';
    end if;
    if v_requires_identity and not coalesce(v_id_verified, false) then
      raise exception 'Verify your identity before setting a viewing fee';
    end if;
    if new.viewing_fee_policy_version is distinct from v_policy_version
       or new.viewing_fee_policy_accepted_at is null then
      raise exception 'Review and accept the current viewing fee policy first';
    end if;
  end if;
  return new;
end;
$function$;
