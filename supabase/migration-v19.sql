-- =====================================================================
-- Sambung Suku Kata — Migration v19
--  (1) Room terbuka/privat: rooms.is_open (default TRUE = terbuka). Hanya host yang
--      mengubahnya (set_room_open), hanya selama masih di lobi.
--  (2) Find Lobby: list_open_rooms() menampilkan room yang terbuka, masih di lobi,
--      belum penuh, dan host-nya MASIH AKTIF (heartbeat), supaya daftar tidak penuh
--      room mati. Room privat tidak pernah tampil; tetap bisa dimasuki lewat kode.
--  (3) Heartbeat host: tabel room_heartbeat (terpisah dari rooms agar denyutnya tidak
--      memicu event realtime ke semua pemain) + touch_room().
--
-- URUTAN DEPLOY: file ini -> deploy Vercel. (functions.sql tidak berubah.)
-- Prasyarat: schema.sql dan migrasi sebelumnya. Aman diulang.
-- =====================================================================

-- (1) Terbuka/privat. Room lama otomatis menjadi terbuka (default).
alter table public.rooms
  add column if not exists is_open boolean not null default true;

create or replace function public.set_room_open(
  p_room_id uuid,
  p_player_id uuid,
  p_open boolean
)
returns void language plpgsql security definer as $$
declare
  v_room public.rooms%rowtype;
begin
  select * into v_room from public.rooms where id = p_room_id;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.host_player_id is distinct from p_player_id then raise exception 'NOT_HOST'; end if;
  if v_room.status <> 'lobby' then raise exception 'NOT_LOBBY'; end if;
  update public.rooms set is_open = coalesce(p_open, true) where id = p_room_id;
end;
$$;

-- (3) Heartbeat host. Tanpa policy RLS: hanya dibaca/ditulis lewat RPC security definer.
create table if not exists public.room_heartbeat (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  seen_at timestamptz not null default now()
);
alter table public.room_heartbeat enable row level security;

-- Dipanggil klien host tiap ~20 dtk selama berada di lobi. Selain host diabaikan.
create or replace function public.touch_room(p_room_id uuid, p_player_id uuid)
returns void language plpgsql security definer as $$
begin
  if exists (select 1 from public.rooms r
              where r.id = p_room_id and r.host_player_id = p_player_id) then
    insert into public.room_heartbeat(room_id, seen_at) values (p_room_id, now())
      on conflict (room_id) do update set seen_at = excluded.seen_at;
  end if;
end;
$$;

-- (2) Find Lobby. Hanya kolom yang perlu untuk memilih room; kode room ikut karena tujuannya
-- memang memungkinkan gabung langsung (room privat tidak pernah muncul).
create or replace function public.list_open_rooms()
returns table (
  code text,
  host_name text,
  host_avatar text,
  player_count int,
  mode text,
  timer_seconds int,
  max_lives int,
  created_at timestamptz
)
language sql stable security definer as $$
  select r.code, h.name, h.avatar, c.n, r.mode, r.timer_seconds, r.max_lives, r.created_at
  from public.rooms r
  join public.room_heartbeat hb on hb.room_id = r.id
  join public.players h on h.id = r.host_player_id
  cross join lateral (
    select count(*)::int as n from public.players p
     where p.room_id = r.id and not p.is_spectator
  ) c
  where r.is_open
    and r.status = 'lobby'
    and hb.seen_at > now() - interval '75 seconds'
    and c.n < 16
  order by r.created_at desc
  limit 30;
$$;

grant execute on function public.set_room_open(uuid, uuid, boolean) to anon, authenticated;
grant execute on function public.touch_room(uuid, uuid) to anon, authenticated;
grant execute on function public.list_open_rooms() to anon, authenticated;
