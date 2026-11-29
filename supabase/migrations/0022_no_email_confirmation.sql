-- No email confirmation: an account works the moment it's created.
--
-- Every new auth.users row is marked confirmed as it's inserted, so the
-- password works straight away whatever the project's "Confirm email"
-- setting says (the app signs in right after signing up: src/app/signup,
-- mobile/app/signup.tsx). Anyone who signed up before this and never
-- clicked the link is confirmed too, so they can sign in now.
--
-- With "Confirm email" still on in the dashboard (Authentication → Sign In
-- / Providers → Email), Supabase also still sends the confirmation email;
-- turning it off stops that, and makes email changes apply at once.

create or replace function public.auto_confirm_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null and new.email_confirmed_at is null then
    new.email_confirmed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists auto_confirm_email on auth.users;
create trigger auto_confirm_email
  before insert on auth.users
  for each row execute function public.auto_confirm_email();

update auth.users
set email_confirmed_at = now()
where email is not null and email_confirmed_at is null;
