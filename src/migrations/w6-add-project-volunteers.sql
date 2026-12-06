-- Apply to an existing W5 database before deploying the W6 application.
CREATE TABLE IF NOT EXISTS public.project_volunteer (
    user_id INTEGER NOT NULL REFERENCES public.users (user_id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES public.project (project_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, project_id)
);
