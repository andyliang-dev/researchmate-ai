-- ============================================================
-- RESEARCHMATE AI
-- Initial database schema
-- ============================================================


-- ============================================================
-- 1. PROFILES
-- Extends Supabase Auth users with application-specific data.
-- ============================================================

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    display_name text,
    avatar_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


-- Automatically create a profile when a user signs up.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, display_name)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', '')
    );

    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();


-- ============================================================
-- 2. USER PREFERENCES
-- Stores appearance, AI and research preferences.
-- ============================================================

create table public.user_preferences (
    user_id uuid primary key references auth.users(id) on delete cascade,

    preferences jsonb not null default '{
        "appearance": {
            "density": "comfortable",
            "animations": true
        },
        "ai": {
            "defaultModel": "auto",
            "responseStyle": "balanced",
            "explanations": true
        },
        "research": {
            "citationStyle": "APA 7",
            "pageNumbers": true,
            "recentPapers": false
        }
    }'::jsonb,

    updated_at timestamptz not null default now()
);


-- ============================================================
-- 3. DOCUMENTS
-- Stores metadata about uploaded research papers.
-- Actual PDF files live in Supabase Storage.
-- ============================================================

create table public.documents (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null references auth.users(id) on delete cascade,

    title text not null,
    authors text[] not null default '{}',
    publication_year integer,
    abstract text,
    keywords text[] not null default '{}',

    file_name text not null,
    file_size bigint not null default 0,
    storage_path text,

    document_type text not null default 'Other'
        check (document_type in (
            'Research Paper',
            'Review',
            'Thesis',
            'Other'
        )),

    status text not null default 'local'
        check (status in (
            'ready',
            'processing',
            'local',
            'failed'
        )),

    pages integer not null default 0,

    added_at timestamptz not null default now(),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, user_id)
);


-- ============================================================
-- 4. PROJECTS
-- ============================================================

create table public.projects (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null references auth.users(id) on delete cascade,

    name text not null,
    description text not null default '',
    objective text not null default '',

    color text not null default 'violet'
        check (color in (
            'violet',
            'blue',
            'emerald',
            'amber'
        )),

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, user_id)
);


-- ============================================================
-- 5. PROJECT DOCUMENTS
-- Many-to-many relationship between projects and documents.
-- ============================================================

create table public.project_documents (
    project_id uuid not null,
    document_id uuid not null,
    user_id uuid not null references auth.users(id) on delete cascade,

    created_at timestamptz not null default now(),

    primary key (project_id, document_id),

    foreign key (project_id, user_id)
        references public.projects(id, user_id)
        on delete cascade,

    foreign key (document_id, user_id)
        references public.documents(id, user_id)
        on delete cascade
);


-- ============================================================
-- 6. PROJECT NOTES
-- ============================================================

create table public.project_notes (
    id uuid primary key default gen_random_uuid(),

    project_id uuid not null,
    user_id uuid not null references auth.users(id) on delete cascade,

    title text not null,
    content text not null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    foreign key (project_id, user_id)
        references public.projects(id, user_id)
        on delete cascade
);


-- ============================================================
-- 7. CONVERSATIONS
-- ============================================================

create table public.conversations (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null references auth.users(id) on delete cascade,

    project_id uuid,

    title text not null default 'New conversation',

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, user_id),

    foreign key (project_id, user_id)
        references public.projects(id, user_id)
        on delete set null
);


-- ============================================================
-- 8. CONVERSATION DOCUMENTS
-- Documents selected as context for a conversation.
-- ============================================================

create table public.conversation_documents (
    conversation_id uuid not null,
    document_id uuid not null,
    user_id uuid not null references auth.users(id) on delete cascade,

    created_at timestamptz not null default now(),

    primary key (conversation_id, document_id),

    foreign key (conversation_id, user_id)
        references public.conversations(id, user_id)
        on delete cascade,

    foreign key (document_id, user_id)
        references public.documents(id, user_id)
        on delete cascade
);


-- ============================================================
-- 9. MESSAGES
-- Each message belongs to a conversation.
-- JSONB allows structured message content and citations.
-- ============================================================

create table public.messages (
    id uuid primary key default gen_random_uuid(),

    conversation_id uuid not null,
    user_id uuid not null references auth.users(id) on delete cascade,

    role text not null
        check (role in ('user', 'assistant')),

    content jsonb not null,

    citations jsonb not null default '[]'::jsonb,

    created_at timestamptz not null default now(),

    foreign key (conversation_id, user_id)
        references public.conversations(id, user_id)
        on delete cascade
);


-- ============================================================
-- 10. INDEXES
-- Improve common queries.
-- ============================================================

create index documents_user_id_idx
    on public.documents(user_id);

create index projects_user_id_idx
    on public.projects(user_id);

create index conversations_user_id_idx
    on public.conversations(user_id);

create index conversations_updated_at_idx
    on public.conversations(updated_at desc);

create index messages_conversation_id_idx
    on public.messages(conversation_id);

create index messages_created_at_idx
    on public.messages(created_at);

create index project_notes_project_id_idx
    on public.project_notes(project_id);


-- ============================================================
-- 11. ROW LEVEL SECURITY
-- Users can only access their own data.
-- ============================================================

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.documents enable row level security;
alter table public.projects enable row level security;
alter table public.project_documents enable row level security;
alter table public.project_notes enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_documents enable row level security;
alter table public.messages enable row level security;


-- Profiles

create policy "Users can view their own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);


-- Preferences

create policy "Users manage their own preferences"
on public.user_preferences for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Documents

create policy "Users manage their own documents"
on public.documents for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Projects

create policy "Users manage their own projects"
on public.projects for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Project documents

create policy "Users manage their own project documents"
on public.project_documents for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Project notes

create policy "Users manage their own project notes"
on public.project_notes for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Conversations

create policy "Users manage their own conversations"
on public.conversations for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Conversation documents

create policy "Users manage their own conversation documents"
on public.conversation_documents for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Messages

create policy "Users manage their own messages"
on public.messages for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- ============================================================
-- 12. STORAGE
-- Private bucket for research documents.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('research-documents', 'research-documents', false)
on conflict (id) do nothing;


create policy "Users can view their own uploaded documents"
on storage.objects for select
using (
    bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can upload their own documents"
on storage.objects for insert
with check (
    bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can update their own documents"
on storage.objects for update
using (
    bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
    bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete their own documents"
on storage.objects for delete
using (
    bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
);