-- jsonb::text includes whitespace after separators (for example,
-- {"assetId": "..."}). The original reference checks searched for compact
-- JSON and consequently missed real media references. Walk JSON values
-- structurally so whitespace and unrelated text cannot affect the result.
-- Keep the storage bucket private; visibility remains per object and derived
-- from published content.

create or replace function public.cms_jsonb_references_asset(p_value jsonb, p_asset uuid)
returns boolean
language plpgsql
immutable
parallel safe
set search_path = pg_catalog
as $$
declare
  child jsonb;
begin
  if p_value is null then
    return false;
  end if;

  if jsonb_typeof(p_value) = 'object' then
    if p_value ->> 'assetId' = p_asset::text then
      return true;
    end if;
    for child in select value from pg_catalog.jsonb_each(p_value) loop
      if public.cms_jsonb_references_asset(child, p_asset) then
        return true;
      end if;
    end loop;
  elsif jsonb_typeof(p_value) = 'array' then
    for child in select value from pg_catalog.jsonb_array_elements(p_value) loop
      if public.cms_jsonb_references_asset(child, p_asset) then
        return true;
      end if;
    end loop;
  end if;

  return false;
end;
$$;

create or replace function public.cms_refresh_media_visibility()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update cms_media m
  set is_public = exists (
    select 1 from (
      select published as payload from cms_documents where published is not null
      union all select published from cms_service_groups where published is not null
      union all select published from cms_services where published is not null
      union all select published from cms_specialties where published is not null
      union all select published from cms_videos where published is not null
      union all select published from cms_reviews where published is not null
      union all select published from cms_articles where published is not null
      union all select published from cms_before_after_cases where published is not null
      union all select published from cms_credentials where published is not null
      union all select published from cms_timeline where published is not null
      union all select published from cms_certificates where published is not null
    ) published_content
    where cms_jsonb_references_asset(published_content.payload, m.id)
  )
  where m.storage_path is not null;
end;
$$;

create or replace function public.cms_media_usage(p_asset uuid)
returns table (table_name text, record_id uuid, label text, in_draft boolean, in_published boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not cms_is_editor() then
    raise exception 'You don''t have permission to do this.' using errcode = '42501';
  end if;

  return query
    select 'cms_documents'::text, d.id, d.key, cms_jsonb_references_asset(d.draft, p_asset), cms_jsonb_references_asset(d.published, p_asset)
    from cms_documents d where cms_jsonb_references_asset(d.draft, p_asset) or cms_jsonb_references_asset(d.published, p_asset)
    union all
    select 'cms_service_groups', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_service_groups c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_services', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_services c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_specialties', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_specialties c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_videos', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_videos c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_reviews', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_reviews c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_articles', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_articles c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_before_after_cases', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_before_after_cases c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_credentials', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_credentials c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_timeline', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_timeline c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset)
    union all
    select 'cms_certificates', c.id, c.slug, cms_jsonb_references_asset(c.draft, p_asset), cms_jsonb_references_asset(c.published, p_asset)
    from cms_certificates c where cms_jsonb_references_asset(c.draft, p_asset) or cms_jsonb_references_asset(c.published, p_asset);
end;
$$;

create or replace function public.cms_media_block_delete_if_used()
returns trigger
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  in_use boolean;
begin
  select exists (
    select 1 from (
      select draft as payload from cms_documents union all select published from cms_documents
      union all select draft from cms_service_groups union all select published from cms_service_groups
      union all select draft from cms_services union all select published from cms_services
      union all select draft from cms_specialties union all select published from cms_specialties
      union all select draft from cms_videos union all select published from cms_videos
      union all select draft from cms_reviews union all select published from cms_reviews
      union all select draft from cms_articles union all select published from cms_articles
      union all select draft from cms_before_after_cases union all select published from cms_before_after_cases
      union all select draft from cms_credentials union all select published from cms_credentials
      union all select draft from cms_timeline union all select published from cms_timeline
      union all select draft from cms_certificates union all select published from cms_certificates
    ) content_blobs
    where cms_jsonb_references_asset(content_blobs.payload, old.id)
  ) into in_use;

  if in_use then
    raise exception 'This item is still used elsewhere, so it can''t be removed.' using errcode = '23503';
  end if;

  return old;
end;
$$;

grant execute on function public.cms_refresh_media_visibility() to authenticated;

-- `anon` (the publishable key `npm run cms:sync` uses at build time) has no
-- grant on cms_media at all. storage.objects' `cms_media_storage_read`
-- policy evaluates `exists (select 1 from cms_media m where ...)` as the
-- querying role, so for anon that subquery hits "permission denied for
-- table cms_media" before row security is even applied -- is_public being
-- correct (the fix above) is not enough on its own. Grant read access
-- scoped to public rows only, mirroring the same is_public gate the
-- storage policy already uses; this does not widen what editors can see
-- (cms_media_read, unchanged, still covers non-public rows for them).
grant select on cms_media to anon;
drop policy if exists cms_media_public_read on cms_media;
create policy cms_media_public_read on cms_media for select to anon, authenticated using (is_public);

-- Repair per-file visibility using the same rule as normal CMS publishing.
select public.cms_refresh_media_visibility();
