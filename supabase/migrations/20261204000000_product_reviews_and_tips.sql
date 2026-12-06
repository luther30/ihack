do $$
declare
  function_definition text;
  old_tip_check text := 'p_tip_percentage not in (0, 10, 20, 30)';
  new_tip_check text := 'p_tip_percentage not in (0, 10, 20, 30, 40)';
begin
  function_definition := pg_get_functiondef(
    'public.create_checkout_order(text,jsonb,jsonb,numeric,text,numeric,numeric,text)'::regprocedure
  );

  if position(old_tip_check in function_definition) > 0 then
    execute replace(function_definition, old_tip_check, new_tip_check);
  elsif position(new_tip_check in function_definition) = 0 then
    raise exception 'Could not locate create_checkout_order tip percentage validation.';
  end if;
end;
$$;

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id integer not null,
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 80),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 2000),
  image_url text check (image_url is null or char_length(image_url) <= 2048),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_public_idx
  on public.product_reviews(product_id, created_at desc)
  where status = 'approved';

alter table public.product_reviews enable row level security;
revoke all on public.product_reviews from anon, authenticated;
grant all on public.product_reviews to service_role;
