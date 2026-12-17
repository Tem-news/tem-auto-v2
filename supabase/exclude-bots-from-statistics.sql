-- Exclude identified automated clients from both counters; keep public reading available.
-- User-Agent identification is a filter, not proof that remaining traffic is human.
create or replace function temauto_analytics.is_bot_request()
returns boolean language sql stable set search_path = ''
as $function$
  select coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'user-agent','')
    ~* '(^|[^a-z])(meta-webindexer|meta-externalagent|meta-externalfetcher|meta-externalads|facebookexternalhit|facebot|googlebot|googleother|google-inspectiontool|adsbot-google|mediapartners-google|storebot-google|bingbot|bingpreview|adidxbot|msnbot|duckduckbot|duckassistbot|yandexbot|yandeximages|baiduspider|bytespider|applebot|petalbot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-user|claude-searchbot|anthropic-ai|ccbot|perplexitybot|perplexity-user|amazonbot|ahrefsbot|semrushbot|mj12bot|dotbot|dataforseobot|sogou|exabot|slurp|twitterbot|linkedinbot|pinterestbot|telegrambot|discordbot|slackbot|headlesschrome|phantomjs)([^a-z]|$)';
$function$;
revoke all on function temauto_analytics.is_bot_request() from public, anon, authenticated;

create or replace function public.temauto_record_visit(p_visitor_id uuid,p_country text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
begin
  if p_visitor_id is null then raise exception 'Visitor required'; end if;
  if temauto_analytics.is_bot_request() then
    return public.temauto_visit_stats();
  end if;
  insert into temauto_analytics.visitors as existing(visitor_id,country_code)
    values(p_visitor_id,case when p_country ~ '^[a-z]{2}$' then p_country else null end)
  on conflict(visitor_id) do update set counted_at=now(),country_code=excluded.country_code
    where existing.counted_at <= now()-interval '24 hours';
  return public.temauto_visit_stats();
end;
$function$;

create or replace function public.increment_view(car_id bigint)
returns bigint language plpgsql security definer set search_path = ''
as $function$
declare
  current_views bigint;
begin
  if temauto_analytics.is_bot_request() then
    select views into current_views from public.cars where id=car_id;
    return current_views;
  end if;
  update public.cars set views=coalesce(views,0)+1 where id=car_id returning views into current_views;
  return current_views;
end;
$function$;
