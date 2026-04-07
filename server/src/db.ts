import { Pool } from 'pg'

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
})

// ── Schema init ─────────────────────────────────────────────────────────────

export async function initSchema() {
  await db.query(`
    create table if not exists reactions (
      file_id   text        not null,
      user_id   text        not null,
      type      text        not null check (type in ('like', 'dislike')),
      created_at timestamptz not null default now(),
      primary key (file_id, user_id)
    );

    create index if not exists reactions_file_id_idx on reactions (file_id);

    -- Session store table (connect-pg-simple)
    create table if not exists session (
      sid    varchar      not null collate "default",
      sess   json         not null,
      expire timestamp(6) not null,
      primary key (sid) not deferrable initially immediate
    );

    create index if not exists idx_session_expire on session (expire);
  `)
  console.log('✓ Database schema ready')
}
