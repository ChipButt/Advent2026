// Disposable fixture only. Install checked-in village production SQL in PGlite,
// not against Workshop or Live. Baseline auth/standings are synthetic.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
export async function installVillageCore(db){
 await db.exec(`drop table elf_village_private.companions;
 alter table public.profiles add column avatar_config jsonb;
 alter table public.profiles add column joined_at timestamptz default now();
 alter table public.profiles add constraint profiles_avatar_config_valid check(avatar_config is null or jsonb_typeof(avatar_config)='object');
 alter table public.race_attempts add column event_day integer;
 create table elf_admin_private.winter_outfits(id bigint generated always as identity,player_id uuid,created_at timestamptz default now());
 create table elf_admin_private.winter_earned(player_id uuid,collection text,milestone integer,earned_at timestamptz default now(),shown_at timestamptz,primary key(player_id,collection,milestone));
 create table elf_admin_private.winter_placements(player_id uuid,day integer,best_position integer,primary key(player_id,day));
 create view public.event_standings as select null::uuid player_id,null::integer as "day",null::integer as "position" where false;`);
 const core=read('supabase/workshop-release/dec15-ordered-release.sql');
 // Exclude deployment-only guards/admin infrastructure, retain every core
 // definition, catalog and award trigger in the ordered release.
 const between=(s,start,end)=>{assert(s.includes(start)&&s.includes(end));return s.slice(s.indexOf(start),s.indexOf(end));};
 await db.exec(between(core,'-- Workshop 20261212181928','-- Humbug reports:'));
 await db.exec(between(core,'-- V7 award collections and village activity tracking','-- Release verification:'));
 await db.exec(between(core,'-- Workshop extension: nine additional personal award milestones','CREATE TEMP TABLE elf_release_expected'));
 const incremental=read('supabase/workshop-release/dec18-incremental-release.sql');
 await db.exec(between(incremental,'-- 20261217013656-village_gift_thank_you_cards.sql','DO $guard$ BEGIN\n IF EXISTS (SELECT 1 FROM (VALUES'));
 const winter=read('supabase/winter-features.sql');
 await db.exec(between(winter,'create or replace function elf_admin_private.winter_metrics(a uuid)','alter table elf_admin_private.winter_earned add column'));
 // Old award/gift acknowledgements are real, but the test starts on a settled
 // first-visit account. Install each ack definition without unrelated legacy handlers.
 const names=['winter_ack_gift','winter_ack_collection','winter_ack_award','winter_ack_rewards'];
 for(const name of names)for(const schema of ['elf_admin_private','public']){
  const marker='create or replace function '+schema+'.'+(schema==='public'?'elf_':'')+name+'(';
  let i=winter.indexOf(marker);assert(i>=0,marker);const end=winter.indexOf('$$;',i);assert(end>i);await db.exec(winter.slice(i,end+3));
 }
}
