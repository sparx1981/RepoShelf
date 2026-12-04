-- Styles inherit existing board ownership and collection-removal cascade rules.
begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000c1'),('00000000-0000-0000-0000-0000000000c2');
do $$
declare u uuid := '00000000-0000-0000-0000-0000000000c1';other uuid := '00000000-0000-0000-0000-0000000000c2';a uuid;b uuid;r jsonb;
begin
 insert into public.user_likes(user_id,project_id,project_snapshot) values(u,'ss:styles/stripe','{"name":"Stripe","category":"Style"}');
 begin
  insert into public.user_likes(user_id,project_id) values(u,'ss:styles/../stripe');
  raise exception 'invalid style ID accepted';
 exception when check_violation then null;
 end;
 a := (public.reposhelf_board_save(u,null,'Style shortlist','')->>'id')::uuid;
 b := (public.reposhelf_board_save(u,null,'Website project','')->>'id')::uuid;
 if public.reposhelf_board_item(u,a,'ss:styles/stripe',true)->>'ok' <> 'true' then raise exception 'style could not join board';end if;
 perform public.reposhelf_board_item(u,b,'ss:styles/stripe',true);
 if (select count(*) from public.board_items where user_id=u and project_id='ss:styles/stripe') <> 2 then raise exception 'style should join multiple boards';end if;
 if public.reposhelf_board_item(u,a,'ss:styles/not-saved',true)->>'reason' <> 'not_in_collection' then raise exception 'unsaved style accepted';end if;
 if public.reposhelf_board_item(other,a,'ss:styles/stripe',true)->>'reason' <> 'not_found' then raise exception 'board ownership bypassed';end if;
 if public.reposhelf_board_get(other,a::text) is not null then raise exception 'board exposed to another user';end if;
 r := public.reposhelf_board_get(u,a::text);
 if r->'items'->0->'snapshot'->>'name' <> 'Stripe' then raise exception 'style snapshot lost';end if;
 delete from public.user_likes where user_id=u and project_id='ss:styles/stripe';
 if exists(select 1 from public.board_items where user_id=u) then raise exception 'removed style remains on boards';end if;
end $$;
rollback;
