-- Styles use the existing collection and board membership model.
-- Apply before deploying the application. Safe to reapply; existing IDs stay valid.
begin;
alter table public.user_likes drop constraint if exists user_likes_project_id_check;
alter table public.user_likes add constraint user_likes_project_id_check check (
  length(project_id) <= 220 and (
    project_id ~ '^(hf:)?[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+$'
    or project_id ~ '^ss:(siteshelf|sceneai|ui|bg|img|styles)/[a-z0-9-]{1,80}$'
  )
);
commit;
