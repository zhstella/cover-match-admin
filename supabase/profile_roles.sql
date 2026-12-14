-- Role changes are limited to the server, after it verifies the Supabase session.
-- The shared pc_protect_admin_flag trigger still protects reader profile writes.
begin;

create or replace function public.admin_change_profile_role(
  actor_id uuid, target_id uuid, expected_admin boolean, new_admin boolean
) returns text
language plpgsql security invoker set search_path = ''
as $$
begin
  if actor_id is null or target_id is null or actor_id = target_id
     or expected_admin is null or new_admin is null or expected_admin = new_admin then
    return 'invalid';
  end if;

  -- Serialize overlapping changes, including two admins demoting each other.
  perform id from public.profiles
    where id in (actor_id, target_id) order by id for update;

  if not exists (select 1 from public.profiles where id = actor_id and is_superadmin) then
    return 'forbidden';
  end if;

  update public.profiles set is_superadmin = new_admin, updated_at = now()
    where id = target_id and is_superadmin = expected_admin;
  if not found then
    return 'stale';
  end if;
  return 'updated';
end;
$$;

revoke all on function public.admin_change_profile_role(uuid, uuid, boolean, boolean)
  from public, anon, authenticated;
grant execute on function public.admin_change_profile_role(uuid, uuid, boolean, boolean)
  to service_role;

commit;
