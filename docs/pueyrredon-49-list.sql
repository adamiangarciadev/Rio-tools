do $$
declare src text := pg_get_functiondef('public.mt2_pilot_list(jsonb)'::regprocedure);
begin
if strpos(src,'where not public.rio_branch_retired')=0 or strpos(src,'PUEYRREDON 49')>0 then raise exception 'Unexpected list definition'; end if;
src:=replace(src,'where not public.rio_branch_retired',$filter$where ((p->>'branch'='PUEYRREDON 115' and (public.rio_branch_retired(data->>'hacia') or data->>'hacia' in ('PUEYRREDON 49','PUEYRREDÓN 49','PUEY 49')) and data->>'fecha'<=today)
   or (not public.rio_branch_retired$filter$);
src:=replace(src,'and (case when coalesce(p',')) and (case when coalesce(p');
execute src;
end $$;
