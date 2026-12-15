-- Rehearsal schema reconstructed from live catalog metadata only; no production rows.
-- Standalone PostgreSQL 17; auth service is represented by its users/sessions schema and claim helpers.
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth; CREATE SCHEMA extensions; CREATE SCHEMA elf_admin_private; CREATE SCHEMA elf_team_private; CREATE SCHEMA elf_family_private; CREATE SCHEMA elf_word_salad_private; CREATE SCHEMA supabase_migrations;
CREATE EXTENSION pgcrypto WITH SCHEMA extensions; CREATE EXTENSION "uuid-ossp" WITH SCHEMA extensions;
SET search_path TO "$user", public, extensions;
CREATE TYPE auth.aal_level AS ENUM ('aal1','aal2','aal3');
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb) $$;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT auth.jwt()->>'role' $$;
GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role;
CREATE TABLE supabase_migrations.schema_migrations(version text PRIMARY KEY,name text,statements text[]);
INSERT INTO supabase_migrations.schema_migrations(version,name) VALUES ('20261213183438','sorting_shift_dec13_grandfathered_retry');
CREATE TABLE "auth"."sessions" (
"id" uuid NOT NULL,
"user_id" uuid NOT NULL,
"created_at" timestamp with time zone,
"updated_at" timestamp with time zone,
"factor_id" uuid,
"aal" auth.aal_level,
"not_after" timestamp with time zone,
"refreshed_at" timestamp without time zone,
"user_agent" text,
"ip" inet,
"tag" text,
"oauth_client_id" uuid,
"refresh_token_hmac_key" text,
"refresh_token_counter" bigint,
"scopes" text
);
ALTER TABLE "auth"."sessions" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "auth"."users" (
"instance_id" uuid,
"id" uuid NOT NULL,
"aud" character varying(255),
"role" character varying(255),
"email" character varying(255),
"encrypted_password" character varying(255),
"email_confirmed_at" timestamp with time zone,
"invited_at" timestamp with time zone,
"confirmation_token" character varying(255),
"confirmation_sent_at" timestamp with time zone,
"recovery_token" character varying(255),
"recovery_sent_at" timestamp with time zone,
"email_change_token_new" character varying(255),
"email_change" character varying(255),
"email_change_sent_at" timestamp with time zone,
"last_sign_in_at" timestamp with time zone,
"raw_app_meta_data" jsonb,
"raw_user_meta_data" jsonb,
"is_super_admin" boolean,
"created_at" timestamp with time zone,
"updated_at" timestamp with time zone,
"phone" text DEFAULT NULL::character varying,
"phone_confirmed_at" timestamp with time zone,
"phone_change" text DEFAULT ''::character varying,
"phone_change_token" character varying(255) DEFAULT ''::character varying,
"phone_change_sent_at" timestamp with time zone,
"confirmed_at" timestamp with time zone GENERATED ALWAYS AS (LEAST(email_confirmed_at, phone_confirmed_at)) STORED,
"email_change_token_current" character varying(255) DEFAULT ''::character varying,
"email_change_confirm_status" smallint DEFAULT 0,
"banned_until" timestamp with time zone,
"reauthentication_token" character varying(255) DEFAULT ''::character varying,
"reauthentication_sent_at" timestamp with time zone,
"is_sso_user" boolean DEFAULT false NOT NULL,
"deleted_at" timestamp with time zone,
"is_anonymous" boolean DEFAULT false NOT NULL
);
ALTER TABLE "auth"."users" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."access_audit" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"actor_id" uuid,
"player_id" uuid NOT NULL,
"event_day" integer NOT NULL,
"granted" boolean NOT NULL,
"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."access_audit" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."account_network_observations" (
"player_id" uuid NOT NULL,
"action" text NOT NULL,
"country" text NOT NULL,
"region" text DEFAULT ''::text NOT NULL,
"observed_at" timestamp with time zone NOT NULL
);
ALTER TABLE "elf_admin_private"."account_network_observations" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."administrators" (
"player_id" uuid NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."administrators" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."competitor_messages" (
"id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"actor_id" uuid,
"title" text NOT NULL,
"body" text NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL,
"acknowledged_at" timestamp with time zone,
"cancelled_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."competitor_messages" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."credential_audit" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"player_id" uuid NOT NULL,
"actor_id" uuid,
"action" text NOT NULL,
"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."credential_audit" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."deletion_audit" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"player_id" uuid NOT NULL,
"actor_id" uuid NOT NULL,
"deleted_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."deletion_audit" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."early_access" (
"player_id" uuid NOT NULL,
"event_day" integer NOT NULL,
"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
"granted_by" uuid
);
ALTER TABLE "elf_admin_private"."early_access" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."email_corrections" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"actor_id" uuid,
"player_id" uuid NOT NULL,
"old_email" text NOT NULL,
"new_email" text NOT NULL,
"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."email_corrections" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."moderation" (
"player_id" uuid NOT NULL,
"access_state" text DEFAULT 'active'::text NOT NULL,
"suspended_until" timestamp with time zone,
"access_message" text DEFAULT ''::text NOT NULL,
"disqualified" boolean DEFAULT false NOT NULL,
"disqualification_message" text DEFAULT ''::text NOT NULL,
"revision" bigint DEFAULT 0 NOT NULL,
"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."moderation" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."moderation_audit" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"player_id" uuid NOT NULL,
"actor_id" uuid NOT NULL,
"action" text NOT NULL,
"message" text DEFAULT ''::text NOT NULL,
"suspended_until" timestamp with time zone,
"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."moderation_audit" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."practice_plays" (
"id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"event_day" integer NOT NULL,
"started_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."practice_plays" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."snowball_adjustments" (
"request_id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"actor_id" uuid,
"delta" integer NOT NULL,
"balance_after" integer NOT NULL,
"reason" text DEFAULT ''::text NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL,
"gift_shown_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."snowball_adjustments" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."snowball_wallets" (
"player_id" uuid NOT NULL,
"balance" integer DEFAULT 0 NOT NULL,
"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."snowball_wallets" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_collection_reveals" (
"player_id" uuid NOT NULL,
"initial_awards" jsonb DEFAULT '[]'::jsonb NOT NULL,
"revealed_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."winter_collection_reveals" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_credits" (
"player_id" uuid NOT NULL,
"kind" text NOT NULL,
"source" text NOT NULL,
"amount" integer NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL,
"shown_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."winter_credits" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_earned" (
"player_id" uuid NOT NULL,
"collection" text NOT NULL,
"milestone" integer NOT NULL,
"earned_at" timestamp with time zone DEFAULT now() NOT NULL,
"shown_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."winter_earned" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_featured" (
"player_id" uuid NOT NULL,
"collection" text NOT NULL,
"milestone" integer NOT NULL
);
ALTER TABLE "elf_admin_private"."winter_featured" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_gate" (
"singleton" boolean DEFAULT true NOT NULL,
"enabled" boolean DEFAULT false NOT NULL,
"enabled_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."winter_gate" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_outfits" (
"id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
"player_id" uuid NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."winter_outfits" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_placements" (
"player_id" uuid NOT NULL,
"day" integer NOT NULL,
"best_position" integer NOT NULL
);
ALTER TABLE "elf_admin_private"."winter_placements" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_practices" (
"id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_admin_private"."winter_practices" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_shots" (
"id" uuid NOT NULL,
"sender" uuid NOT NULL,
"target" uuid NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL,
"resolved_at" timestamp with time zone,
"hit" jsonb,
"wiped_at" timestamp with time zone,
"seen_at" timestamp with time zone
);
ALTER TABLE "elf_admin_private"."winter_shots" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_admin_private"."winter_visits" (
"player_id" uuid NOT NULL,
"day" date NOT NULL,
"streak" integer NOT NULL
);
ALTER TABLE "elf_admin_private"."winter_visits" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_team_private"."code_limits" (
"player_id" uuid NOT NULL,
"window_start" timestamp with time zone DEFAULT now() NOT NULL,
"attempts" integer DEFAULT 0 NOT NULL
);
ALTER TABLE "elf_team_private"."code_limits" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_team_private"."flags" (
"id" uuid DEFAULT gen_random_uuid() NOT NULL,
"owner_id" uuid NOT NULL,
"name" text NOT NULL,
"design" jsonb NOT NULL,
"listed" boolean DEFAULT true NOT NULL,
"code" text DEFAULT upper(encode(gen_random_bytes(4), 'hex'::text)) NOT NULL,
"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "elf_team_private"."flags" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_team_private"."members" (
"player_id" uuid NOT NULL,
"flag_id" uuid NOT NULL
);
ALTER TABLE "elf_team_private"."members" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_word_salad_private"."allocations" (
"attempt_id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"race_day" date NOT NULL,
"difficulty" text NOT NULL,
"slot" integer NOT NULL
);
ALTER TABLE "elf_word_salad_private"."allocations" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_word_salad_private"."lanes" (
"player_id" uuid NOT NULL,
"difficulty" text NOT NULL,
"lane" integer NOT NULL
);
ALTER TABLE "elf_word_salad_private"."lanes" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "elf_word_salad_private"."puzzles" (
"difficulty" text NOT NULL,
"slot" integer NOT NULL,
"puzzle" jsonb NOT NULL
);
ALTER TABLE "elf_word_salad_private"."puzzles" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."elf_family_devices" (
"token_hash" text NOT NULL,
"parent_id" uuid NOT NULL,
"expires_at" timestamp with time zone DEFAULT (now() + '30 days'::interval) NOT NULL
);
ALTER TABLE "public"."elf_family_devices" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."elf_family_members" (
"child_id" uuid NOT NULL,
"parent_id" uuid NOT NULL,
"login_code" text NOT NULL,
"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "public"."elf_family_members" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."elf_family_pins" (
"player_id" uuid NOT NULL,
"pin_hash" text NOT NULL,
"failures" integer DEFAULT 0 NOT NULL,
"blocked_until" timestamp with time zone
);
ALTER TABLE "public"."elf_family_pins" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."elf_family_play_sessions" (
"session_id" uuid NOT NULL,
"player_id" uuid NOT NULL,
"device_hash" text NOT NULL
);
ALTER TABLE "public"."elf_family_play_sessions" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."events" (
"day" integer NOT NULL,
"opens_on" date NOT NULL,
"game_key" text,
"is_published" boolean DEFAULT false NOT NULL,
"higher_is_better" boolean DEFAULT true NOT NULL,
"testing_unlocked" boolean DEFAULT false NOT NULL
);
ALTER TABLE "public"."events" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."profiles" (
"id" uuid NOT NULL,
"display_name" text NOT NULL,
"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
"avatar_config" jsonb DEFAULT '{"bg": 0, "ear": 1, "hat": 0, "eyes": 0, "face": 0, "hair": 0, "held": 0, "lips": 0, "skin": 1, "boots": 0, "build": 2, "mouth": 0, "height": 2, "lashes": 0, "outfit": 0, "eyewear": 0, "earrings": 0, "eyeColor": 2, "freckles": 0, "hatColor": 0, "trousers": 0, "fullColor": 1, "hairColor": 0, "shoeColor": 0, "facialHair": 0, "fullOutfit": 0, "silhouette": 0, "bottomColor": 0, "outfitColor": 1}'::jsonb
);
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "public"."race_attempts" (
"id" uuid DEFAULT gen_random_uuid() NOT NULL,
"player_id" uuid NOT NULL,
"event_day" integer NOT NULL,
"race_day" date NOT NULL,
"begun_at" timestamp with time zone DEFAULT now() NOT NULL,
"ended_at" timestamp with time zone,
"status" text DEFAULT 'started'::text NOT NULL,
"result" numeric,
"attempt_slot" smallint DEFAULT 1 NOT NULL,
"sorting_retry_granted" boolean DEFAULT false NOT NULL
);
ALTER TABLE "public"."race_attempts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth.users ADD PRIMARY KEY(id);
ALTER TABLE auth.sessions ADD PRIMARY KEY(id);
ALTER TABLE "elf_admin_private"."access_audit" ADD CONSTRAINT "access_audit_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."account_network_observations" ADD CONSTRAINT "account_network_observations_action_check" CHECK ((action = ANY (ARRAY['signup'::text, 'login'::text])));
ALTER TABLE "elf_admin_private"."account_network_observations" ADD CONSTRAINT "account_network_observations_pkey" PRIMARY KEY (player_id, action);
ALTER TABLE "elf_admin_private"."account_network_observations" ADD CONSTRAINT "account_network_observations_region_check" CHECK ((char_length(region) <= 100));
ALTER TABLE "elf_admin_private"."account_network_observations" ADD CONSTRAINT "account_network_observations_country_check" CHECK ((country ~ '^[A-Z]{2}$'::text));
ALTER TABLE "elf_admin_private"."administrators" ADD CONSTRAINT "administrators_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_admin_private"."competitor_messages" ADD CONSTRAINT "competitor_messages_title_check" CHECK (((char_length(title) >= 1) AND (char_length(title) <= 80)));
ALTER TABLE "elf_admin_private"."competitor_messages" ADD CONSTRAINT "competitor_messages_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."competitor_messages" ADD CONSTRAINT "competitor_messages_body_check" CHECK (((char_length(body) >= 1) AND (char_length(body) <= 1500)));
ALTER TABLE "elf_admin_private"."credential_audit" ADD CONSTRAINT "credential_audit_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."credential_audit" ADD CONSTRAINT "credential_audit_action_check" CHECK ((action = ANY (ARRAY['reset_email_requested'::text, 'temporary_password_set'::text, 'temporary_password_changed'::text, 'pin_reset'::text])));
ALTER TABLE "elf_admin_private"."deletion_audit" ADD CONSTRAINT "deletion_audit_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."early_access" ADD CONSTRAINT "early_access_pkey" PRIMARY KEY (player_id, event_day);
ALTER TABLE "elf_admin_private"."email_corrections" ADD CONSTRAINT "email_corrections_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."moderation" ADD CONSTRAINT "moderation_check" CHECK ((((access_state = 'suspended'::text) AND (suspended_until IS NOT NULL)) OR ((access_state <> 'suspended'::text) AND (suspended_until IS NULL))));
ALTER TABLE "elf_admin_private"."moderation" ADD CONSTRAINT "moderation_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_admin_private"."moderation" ADD CONSTRAINT "moderation_access_state_check" CHECK ((access_state = ANY (ARRAY['active'::text, 'suspended'::text, 'banned'::text, 'removed'::text])));
ALTER TABLE "elf_admin_private"."moderation_audit" ADD CONSTRAINT "moderation_audit_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."practice_plays" ADD CONSTRAINT "practice_plays_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."snowball_adjustments" ADD CONSTRAINT "snowball_adjustments_pkey" PRIMARY KEY (request_id);
ALTER TABLE "elf_admin_private"."snowball_adjustments" ADD CONSTRAINT "snowball_adjustments_delta_check" CHECK ((delta <> 0));
ALTER TABLE "elf_admin_private"."snowball_adjustments" ADD CONSTRAINT "snowball_adjustments_balance_after_check" CHECK (((balance_after >= 0) AND (balance_after <= 1000000)));
ALTER TABLE "elf_admin_private"."snowball_wallets" ADD CONSTRAINT "snowball_wallets_balance_check" CHECK (((balance >= 0) AND (balance <= 1000000)));
ALTER TABLE "elf_admin_private"."snowball_wallets" ADD CONSTRAINT "snowball_wallets_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_admin_private"."winter_collection_reveals" ADD CONSTRAINT "winter_collection_reveals_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_admin_private"."winter_credits" ADD CONSTRAINT "winter_credits_amount_check" CHECK ((amount > 0));
ALTER TABLE "elf_admin_private"."winter_credits" ADD CONSTRAINT "winter_credits_pkey" PRIMARY KEY (player_id, kind, source);
ALTER TABLE "elf_admin_private"."winter_earned" ADD CONSTRAINT "winter_earned_pkey" PRIMARY KEY (player_id, collection, milestone);
ALTER TABLE "elf_admin_private"."winter_featured" ADD CONSTRAINT "winter_featured_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_admin_private"."winter_gate" ADD CONSTRAINT "winter_gate_singleton_check" CHECK (singleton);
ALTER TABLE "elf_admin_private"."winter_gate" ADD CONSTRAINT "winter_gate_pkey" PRIMARY KEY (singleton);
ALTER TABLE "elf_admin_private"."winter_outfits" ADD CONSTRAINT "winter_outfits_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."winter_placements" ADD CONSTRAINT "winter_placements_pkey" PRIMARY KEY (player_id, day);
ALTER TABLE "elf_admin_private"."winter_practices" ADD CONSTRAINT "winter_practices_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."winter_shots" ADD CONSTRAINT "winter_shots_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_admin_private"."winter_shots" ADD CONSTRAINT "winter_shots_check" CHECK ((sender <> target));
ALTER TABLE "elf_admin_private"."winter_visits" ADD CONSTRAINT "winter_visits_streak_check" CHECK ((streak > 0));
ALTER TABLE "elf_admin_private"."winter_visits" ADD CONSTRAINT "winter_visits_pkey" PRIMARY KEY (player_id, day);
ALTER TABLE "elf_team_private"."code_limits" ADD CONSTRAINT "code_limits_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_team_private"."flags" ADD CONSTRAINT "flags_owner_id_key" UNIQUE (owner_id);
ALTER TABLE "elf_team_private"."flags" ADD CONSTRAINT "flags_code_key" UNIQUE (code);
ALTER TABLE "elf_team_private"."flags" ADD CONSTRAINT "flags_pkey" PRIMARY KEY (id);
ALTER TABLE "elf_team_private"."members" ADD CONSTRAINT "members_pkey" PRIMARY KEY (player_id);
ALTER TABLE "elf_word_salad_private"."allocations" ADD CONSTRAINT "allocations_pkey" PRIMARY KEY (attempt_id);
ALTER TABLE "elf_word_salad_private"."allocations" ADD CONSTRAINT "allocations_player_id_difficulty_slot_key" UNIQUE (player_id, difficulty, slot);
ALTER TABLE "elf_word_salad_private"."lanes" ADD CONSTRAINT "lanes_lane_check" CHECK (((lane >= 0) AND (lane <= 23)));
ALTER TABLE "elf_word_salad_private"."lanes" ADD CONSTRAINT "lanes_difficulty_check" CHECK ((difficulty = ANY (ARRAY['easy'::text, 'medium'::text, 'hard'::text])));
ALTER TABLE "elf_word_salad_private"."lanes" ADD CONSTRAINT "lanes_pkey" PRIMARY KEY (player_id, difficulty);
ALTER TABLE "elf_word_salad_private"."lanes" ADD CONSTRAINT "lanes_difficulty_lane_key" UNIQUE (difficulty, lane);
ALTER TABLE "elf_word_salad_private"."puzzles" ADD CONSTRAINT "puzzles_difficulty_check" CHECK ((difficulty = ANY (ARRAY['easy'::text, 'medium'::text, 'hard'::text])));
ALTER TABLE "elf_word_salad_private"."puzzles" ADD CONSTRAINT "puzzles_pkey" PRIMARY KEY (difficulty, slot);
ALTER TABLE "elf_word_salad_private"."puzzles" ADD CONSTRAINT "puzzles_slot_check" CHECK (((slot >= 1) AND (slot <= 24)));
ALTER TABLE "public"."elf_family_devices" ADD CONSTRAINT "elf_family_devices_token_hash_check" CHECK ((token_hash ~ '^[a-f0-9]{64}$'::text));
ALTER TABLE "public"."elf_family_devices" ADD CONSTRAINT "elf_family_devices_pkey" PRIMARY KEY (token_hash);
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_pkey" PRIMARY KEY (child_id);
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_login_code_check" CHECK ((login_code ~ '^[a-f0-9]{32}$'::text));
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_check" CHECK ((child_id <> parent_id));
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_login_code_key" UNIQUE (login_code);
ALTER TABLE "public"."elf_family_pins" ADD CONSTRAINT "elf_family_pins_pkey" PRIMARY KEY (player_id);
ALTER TABLE "public"."elf_family_play_sessions" ADD CONSTRAINT "elf_family_play_sessions_pkey" PRIMARY KEY (session_id);
ALTER TABLE "public"."events" ADD CONSTRAINT "assigned_if_published" CHECK (((NOT is_published) OR (game_key IS NOT NULL)));
ALTER TABLE "public"."events" ADD CONSTRAINT "events_day_check" CHECK (((day >= 1) AND (day <= 24)));
ALTER TABLE "public"."events" ADD CONSTRAINT "events_pkey" PRIMARY KEY (day);
ALTER TABLE "public"."profiles" ADD CONSTRAINT "profiles_avatar_config_valid" CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
ALTER TABLE "public"."profiles" ADD CONSTRAINT "profiles_display_name_check" CHECK (((char_length(TRIM(BOTH FROM display_name)) >= 3) AND (char_length(TRIM(BOTH FROM display_name)) <= 28)));
ALTER TABLE "public"."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "one_official_attempt_per_event_per_uk_day" UNIQUE (player_id, event_day, race_day, attempt_slot);
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "sorting_retry_scope" CHECK (((attempt_slot = 1) OR ((attempt_slot = 2) AND (event_day = 13) AND (race_day = '2026-12-13'::date))));
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "race_attempts_pkey" PRIMARY KEY (id);
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "sorting_retry_grant_scope" CHECK (((NOT sorting_retry_granted) OR ((attempt_slot = 1) AND (event_day = 13) AND (race_day = '2026-12-13'::date) AND (begun_at < '2026-12-13 18:26:14.349715+00'::timestamp with time zone))));
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "race_attempts_status_check" CHECK ((status = ANY (ARRAY['started'::text, 'finished'::text])));
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "finished_has_result" CHECK ((((status = 'finished'::text) AND (result IS NOT NULL) AND (ended_at IS NOT NULL)) OR ((status = 'started'::text) AND (result IS NULL) AND (ended_at IS NULL))));
ALTER TABLE "elf_admin_private"."access_audit" ADD CONSTRAINT "access_audit_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE "elf_admin_private"."account_network_observations" ADD CONSTRAINT "account_network_observations_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."administrators" ADD CONSTRAINT "administrators_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."competitor_messages" ADD CONSTRAINT "competitor_messages_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."competitor_messages" ADD CONSTRAINT "competitor_messages_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE "elf_admin_private"."early_access" ADD CONSTRAINT "early_access_granted_by_fkey" FOREIGN KEY (granted_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE "elf_admin_private"."early_access" ADD CONSTRAINT "early_access_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."early_access" ADD CONSTRAINT "early_access_event_day_fkey" FOREIGN KEY (event_day) REFERENCES events(day) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."email_corrections" ADD CONSTRAINT "email_corrections_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE "elf_admin_private"."moderation" ADD CONSTRAINT "moderation_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."practice_plays" ADD CONSTRAINT "practice_plays_event_day_fkey" FOREIGN KEY (event_day) REFERENCES events(day) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."practice_plays" ADD CONSTRAINT "practice_plays_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."snowball_adjustments" ADD CONSTRAINT "snowball_adjustments_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."snowball_adjustments" ADD CONSTRAINT "snowball_adjustments_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE "elf_admin_private"."snowball_wallets" ADD CONSTRAINT "snowball_wallets_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_collection_reveals" ADD CONSTRAINT "winter_collection_reveals_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_credits" ADD CONSTRAINT "winter_credits_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_earned" ADD CONSTRAINT "winter_earned_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_featured" ADD CONSTRAINT "winter_featured_player_id_collection_milestone_fkey" FOREIGN KEY (player_id, collection, milestone) REFERENCES elf_admin_private.winter_earned(player_id, collection, milestone) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_featured" ADD CONSTRAINT "winter_featured_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_outfits" ADD CONSTRAINT "winter_outfits_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_placements" ADD CONSTRAINT "winter_placements_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_practices" ADD CONSTRAINT "winter_practices_id_fkey" FOREIGN KEY (id) REFERENCES elf_admin_private.practice_plays(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_practices" ADD CONSTRAINT "winter_practices_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_shots" ADD CONSTRAINT "winter_shots_target_fkey" FOREIGN KEY (target) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_shots" ADD CONSTRAINT "winter_shots_sender_fkey" FOREIGN KEY (sender) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_admin_private"."winter_visits" ADD CONSTRAINT "winter_visits_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_team_private"."code_limits" ADD CONSTRAINT "code_limits_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_team_private"."flags" ADD CONSTRAINT "flags_owner_id_fkey" FOREIGN KEY (owner_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_team_private"."members" ADD CONSTRAINT "members_flag_id_fkey" FOREIGN KEY (flag_id) REFERENCES elf_team_private.flags(id) ON DELETE CASCADE;
ALTER TABLE "elf_team_private"."members" ADD CONSTRAINT "members_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_word_salad_private"."allocations" ADD CONSTRAINT "allocations_attempt_id_fkey" FOREIGN KEY (attempt_id) REFERENCES race_attempts(id) ON DELETE CASCADE;
ALTER TABLE "elf_word_salad_private"."allocations" ADD CONSTRAINT "allocations_difficulty_slot_fkey" FOREIGN KEY (difficulty, slot) REFERENCES elf_word_salad_private.puzzles(difficulty, slot);
ALTER TABLE "elf_word_salad_private"."allocations" ADD CONSTRAINT "allocations_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "elf_word_salad_private"."lanes" ADD CONSTRAINT "lanes_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_devices" ADD CONSTRAINT "elf_family_devices_parent_id_fkey" FOREIGN KEY (parent_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_child_id_fkey" FOREIGN KEY (child_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_members" ADD CONSTRAINT "elf_family_members_parent_id_fkey" FOREIGN KEY (parent_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_pins" ADD CONSTRAINT "elf_family_pins_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_play_sessions" ADD CONSTRAINT "elf_family_play_sessions_session_id_fkey" FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_play_sessions" ADD CONSTRAINT "elf_family_play_sessions_device_hash_fkey" FOREIGN KEY (device_hash) REFERENCES elf_family_devices(token_hash) ON DELETE CASCADE;
ALTER TABLE "public"."elf_family_play_sessions" ADD CONSTRAINT "elf_family_play_sessions_player_id_fkey" FOREIGN KEY (player_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "race_attempts_event_day_fkey" FOREIGN KEY (event_day) REFERENCES events(day);
ALTER TABLE "public"."race_attempts" ADD CONSTRAINT "race_attempts_player_id_fkey" FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
CREATE INDEX elf_competitor_messages_inbox ON elf_admin_private.competitor_messages USING btree (player_id, created_at, id) WHERE ((acknowledged_at IS NULL) AND (cancelled_at IS NULL));
CREATE INDEX elf_competitor_messages_history ON elf_admin_private.competitor_messages USING btree (player_id, created_at DESC);
CREATE INDEX elf_credential_audit_player ON elf_admin_private.credential_audit USING btree (player_id, changed_at DESC);
CREATE INDEX elf_moderation_audit_player ON elf_admin_private.moderation_audit USING btree (player_id, changed_at DESC);
CREATE INDEX elf_practice_player_day ON elf_admin_private.practice_plays USING btree (player_id, event_day);
CREATE INDEX elf_practice_event_player ON elf_admin_private.practice_plays USING btree (event_day, player_id);
CREATE INDEX snowball_adjustments_player_idx ON elf_admin_private.snowball_adjustments USING btree (player_id, created_at DESC);
CREATE INDEX winter_shots_sender ON elf_admin_private.winter_shots USING btree (sender, created_at);
CREATE INDEX winter_shots_target ON elf_admin_private.winter_shots USING btree (target, created_at);
CREATE INDEX members_flag_id_idx ON elf_team_private.members USING btree (flag_id);
CREATE INDEX word_salad_day_slot ON elf_word_salad_private.allocations USING btree (race_day, difficulty, slot);
CREATE INDEX elf_family_devices_parent_id_idx ON public.elf_family_devices USING btree (parent_id);
CREATE INDEX elf_family_members_parent_idx ON public.elf_family_members USING btree (parent_id);
CREATE INDEX elf_family_play_sessions_player_id_idx ON public.elf_family_play_sessions USING btree (player_id);
CREATE UNIQUE INDEX elf_family_play_sessions_device_hash_idx ON public.elf_family_play_sessions USING btree (device_hash);
CREATE UNIQUE INDEX profiles_display_name_lower_unique ON public.profiles USING btree (lower(display_name));
CREATE INDEX race_attempts_event_day_idx ON public.race_attempts USING btree (event_day);
CREATE INDEX race_attempts_latest ON public.race_attempts USING btree (player_id, event_day, begun_at DESC);
SET check_function_bodies = off;
CREATE OR REPLACE FUNCTION elf_admin_private.require_admin()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(
   select 1 from elf_admin_private.administrators a join auth.users u on u.id=a.player_id
   join auth.sessions s on s.user_id=a.player_id
   where a.player_id=v_user and s.id::text=v_session and (s.not_after is null or s.not_after>now())
   and (u.banned_until is null or u.banned_until<=now()) and u.email_confirmed_at is not null
 ) then raise exception 'Administrator access required' using errcode='42501'; end if;
 return v_user;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.push_competitor()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$select elf_family_private.current_competitor()$function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.moderation_state(p_player uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce((select jsonb_build_object(
 'access',case when m.access_state='suspended' and m.suspended_until<=now() then 'active' else m.access_state end,
 'disqualified',m.disqualified,
 'status',case when m.access_state='removed' then 'removed' when m.access_state='banned' then 'banned' when m.access_state='suspended' and m.suspended_until>now() then 'suspended' when m.disqualified then 'disqualified' else 'active' end,
 'message',case when m.access_state in ('removed','banned') or (m.access_state='suspended' and m.suspended_until>now()) then m.access_message when m.disqualified then m.disqualification_message else '' end,
 'access_message',m.access_message,'disqualification_message',m.disqualification_message,
 'until',case when m.access_state='suspended' and m.suspended_until>now() then m.suspended_until end,
 'revision',m.revision) from elf_admin_private.moderation m where m.player_id=p_player),
 '{"access":"active","disqualified":false,"status":"active","message":"","access_message":"","disqualification_message":"","until":null,"revision":0}'::jsonb)
$function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.moderation_eligible(p_player uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select not exists(select 1 from elf_admin_private.moderation m where m.player_id=p_player and (m.disqualified or m.access_state='removed'))
$function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_enabled()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select coalesce((select enabled and enabled_at is not null and enabled_at<=now() from elf_admin_private.winter_gate where singleton),false) $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_actor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; begin a:=elf_family_private.current_competitor(); if not elf_admin_private.winter_enabled() then raise exception 'Winter features are not released' using errcode='42501'; end if; return a; end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_credit(a uuid, k text, s text, n integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ begin
 insert into elf_admin_private.winter_credits(player_id,kind,source,amount) values(a,k,s,n) on conflict do nothing;
 if found then insert into elf_admin_private.snowball_wallets(player_id,balance) values(a,n) on conflict(player_id) do update set balance=elf_admin_private.snowball_wallets.balance+excluded.balance,updated_at=now(); end if;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_outfit_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if exists(select 1 from unnest(array['hat','hatColor','outfit','outfitColor','trousers','bottomColor','fullOutfit','fullColor','boots','shoeColor','scarf','scarfColor','footwear','footwearColor','bottom','shoes']) k
           where old.avatar_config->k is distinct from new.avatar_config->k)
    and (elf_admin_private.winter_enabled() or exists(select 1 from auth.users u where u.id=new.id and u.raw_app_meta_data->'elf_snowball_preview'='true'::jsonb)) then
  insert into elf_admin_private.winter_outfits(player_id) values(new.id);
 end if;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_metrics(a uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object(
 'events',(select count(distinct event_day) from public.race_attempts where player_id=a and status='finished' and result is not null),
 'fashion',(select count(*) from elf_admin_private.winter_outfits where player_id=a),
 'practice',(select count(*) from elf_admin_private.winter_practices where player_id=a),
 'magnet',(select count(*) from elf_admin_private.winter_shots where target=a and hit is not null),
 'sniper',(select count(*) from elf_admin_private.winter_shots where sender=a and hit is not null),
 'streak',coalesce((select max(streak) from elf_admin_private.winter_visits where player_id=a),0),
 'podium',(select count(*) from elf_admin_private.winter_placements where player_id=a and best_position<=3),
 'gold',(select count(*) from elf_admin_private.winter_placements where player_id=a and best_position=1))
$function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_awards(a uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 m:=elf_admin_private.winter_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100]),('sniper',array[10,20,30,40,50,60,70,80,90,100]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at,'shown_at',shown_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_sync()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; d date:=(now() at time zone 'Europe/London')::date; st integer; r record; awards jsonb; begin
 a:=elf_family_private.current_competitor();
 if not elf_admin_private.winter_enabled() then return jsonb_build_object('enabled',false); end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 -- Exactly one starter grant per competitor; no preview or pre-release credit.
 perform elf_admin_private.winter_credit(a,'starter','initial',5);
 perform elf_admin_private.winter_refund_expired(a);
 st:=(elf_admin_private.winter_track_visit()->>'streak')::integer;
 if st>0 and d>=(select (enabled_at at time zone 'Europe/London')::date from elf_admin_private.winter_gate where singleton) and d>(select (created_at at time zone 'Europe/London')::date from elf_admin_private.winter_credits where player_id=a and kind='starter' and source='initial') then
 perform elf_admin_private.winter_credit(a,'visit',d::text,least(st,5));
 end if;
 for r in select id from public.race_attempts where player_id=a and status='finished' and result is not null and ended_at >= (select enabled_at from elf_admin_private.winter_gate where singleton) and not exists(select 1 from elf_admin_private.winter_credits where player_id=a and kind='official' and source=race_attempts.id::text) loop perform elf_admin_private.winter_credit(a,'official',r.id::text,5); end loop;
 awards:=elf_admin_private.winter_awards(a);
 insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at)
 values(a,awards->'earned',case when jsonb_array_length(awards->'earned')=0 then now() else null end)
 on conflict(player_id) do nothing;
 return awards||jsonb_build_object('initial_collection',(select initial_awards from elf_admin_private.winter_collection_reveals where player_id=a and revealed_at is null),'enabled',true,'balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'streak',coalesce(st,0),'server_time',now(),'daily_gift',(select jsonb_build_object('kind',kind,'source',source,'amount',amount,'streak',coalesce(st,0)) from elf_admin_private.winter_credits where player_id=a and shown_at is null and ((kind='visit' and source=d::text) or (kind='starter' and (created_at at time zone 'Europe/London')::date=d)) order by case when kind='starter' then 0 else 1 end limit 1),
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from (select kind,source,amount,created_at from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null union all select 'admin'::text,request_id::text,delta,created_at from elf_admin_private.snowball_adjustments where player_id=a and delta>0 and gift_shown_at is null) rewards),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_resolve(p_id uuid, p_hit jsonb DEFAULT NULL::jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; h jsonb; begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id and sender=a for update;
 if not found then raise exception 'Shot unavailable'; end if;
 if r.resolved_at is not null then return r.hit is not null; end if;
 if now()-r.created_at>interval '2 minutes' then raise exception 'Shot expired'; end if;
 if p_hit is not null and p_hit<>'null'::jsonb then
  if jsonb_typeof(p_hit)<>'object' or jsonb_typeof(p_hit->'x') is distinct from 'number' or jsonb_typeof(p_hit->'y') is distinct from 'number' or jsonb_typeof(p_hit->'seed') is distinct from 'number' or coalesce(p_hit->>'part','') not in ('body','head','arm','left') or (p_hit->>'x')::numeric not between 0 and 320 or (p_hit->>'y')::numeric not between 0 and 492 or (p_hit->>'seed')::numeric not between 0 and 2147483647 then raise exception 'Invalid snow position'; end if;
  h:=jsonb_build_object('x',p_hit->'x','y',p_hit->'y','seed',p_hit->'seed','part',p_hit->'part');
 end if;
 update elf_admin_private.winter_shots set resolved_at=now(),hit=h where id=p_id;
 return h is not null;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_track_visit()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_family_private.current_competitor(); d date:=(now() at time zone 'Europe/London')::date; st integer;
begin
 if d between date '2026-12-01' and date '2026-12-24' then
  perform pg_advisory_xact_lock(hashtextextended(a::text,715));
  select streak into st from elf_admin_private.winter_visits where player_id=a and day=d;
  if not found then
   st:=coalesce((select streak from elf_admin_private.winter_visits where player_id=a and day=d-1),0)+1;
   insert into elf_admin_private.winter_visits(player_id,day,streak) values(a,d,st) on conflict do nothing;
  end if;
 end if;
 return jsonb_build_object('day',d,'streak',coalesce(st,0),'best_streak',coalesce((select max(streak) from elf_admin_private.winter_visits where player_id=a),0));
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_capture_placements()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if TG_OP='UPDATE' and new.result is not distinct from old.result and new.status is not distinct from old.status and new.event_day=old.event_day then return new; end if;
 insert into elf_admin_private.winter_placements(player_id,day,best_position)
 select player_id,day,position::integer from public.event_standings where day=new.event_day and position<=3 and result is not null order by player_id
 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 return new;
 exception when others then raise warning 'Winter placement capture skipped: %',SQLSTATE; return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_refund_expired(a uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare r record; begin
 for r in update elf_admin_private.winter_shots set resolved_at=now() where sender=a and resolved_at is null and created_at<now()-interval '2 minutes' returning id loop
  perform elf_admin_private.winter_credit(a,'refund',r.id::text,1);
 end loop;
end $function$
;
CREATE OR REPLACE FUNCTION public.create_elf_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_name text;
begin
  v_name:=trim(coalesce(new.raw_user_meta_data->>'display_name',''));
  if char_length(v_name)<3 or char_length(v_name)>28 then
    raise exception 'A competitor name of 3 to 28 characters is required';
  end if;
  insert into public.profiles(id,display_name) values(new.id,v_name);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.begin_elf_race(p_day integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
 v_user uuid := elf_family_private.current_competitor();
 v_today date := (now() at time zone 'Europe/London')::date;
 v_event public.events%rowtype;
 v_id uuid;
 v_slot smallint := 1;
begin
 if v_user is null then raise exception 'Sign in to start an official race'; end if;
 if v_today > date '2026-12-24' then raise exception 'Official Elflympics races are open from 1 to 24 December 2026'; end if;
 select * into v_event from public.events where day=p_day;
 if not found or not coalesce(v_event.is_published,false) or (not v_event.testing_unlocked and v_event.opens_on>v_today) then raise exception 'This event is not yet available for official racing'; end if;
 if p_day=13 and v_today=date '2026-12-13' then
  perform pg_advisory_xact_lock(hashtext('sorting-retry-20261213'),hashtext(v_user::text));
  if exists(select 1 from public.race_attempts where player_id=v_user and event_day=p_day and race_day=v_today and attempt_slot=1 and sorting_retry_granted) then v_slot:=2; end if;
 end if;
 begin
  insert into public.race_attempts(player_id,event_day,race_day,attempt_slot) values(v_user,p_day,v_today,v_slot) returning id into v_id;
 exception when unique_violation then raise exception 'Your official attempt for this event has already been used today';
 end;
 return jsonb_build_object('attempt_id',v_id,'event_day',p_day,'race_day',v_today);
end;
$function$
;
CREATE OR REPLACE FUNCTION public.elf_validate_competitor_name()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_name text; v_check text; v_joined text;
begin
 if TG_OP='UPDATE' and new.display_name is not distinct from old.display_name then return new; end if;
 v_name := btrim(normalize(coalesce(new.display_name,''), NFKC));
 if char_length(v_name) not between 3 and 28 or v_name !~ '^[[:alnum:]][[:alnum:] ._''’-]*[[:alnum:]]$' then
  raise exception 'Choose a name of 3–28 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';
 end if;
 v_check:=translate(lower(v_name),'013457@$','oieastas');
 v_check:=regexp_replace(v_check,'[^[:alnum:]]+',' ','g');
 v_joined:=regexp_replace(v_check,'[^[:alnum:]]','','g');
 if v_check ~ '(^| )(fuck[[:alpha:]]*|shit[[:alpha:]]*|bitch[[:alpha:]]*|cunt[[:alpha:]]*|asshole[[:alpha:]]*|wanker[[:alpha:]]*|twat[[:alpha:]]*|dick|dickhead|cock|piss[[:alpha:]]*|bastard[[:alpha:]]*|slut[[:alpha:]]*|whore[[:alpha:]]*|nigg[[:alpha:]]*|fagg[[:alpha:]]*|retard[[:alpha:]]*|nazi[[:alpha:]]*|pedo[[:alpha:]]*|paedo[[:alpha:]]*)( |$)'
 or v_joined ~ '(fuck|motherf[[:alpha:]]*cker|shit|bitch|asshole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile)'
 or v_joined ~ '^(cunt|twat|slut|whore|cock|dick|piss|nazi)[0-9]*$'
 then raise exception 'Please choose a different competitor name. Offensive or inappropriate names are not allowed.' using errcode='22023'; end if;
 new.display_name:=v_name; return new;
end; $function$
;
CREATE OR REPLACE FUNCTION public.elf_link_family_member()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_parent uuid; v_code text; v_existing public.elf_family_members%rowtype;
begin
 if new.raw_app_meta_data->>'elf_family_child' is distinct from 'true' then return new; end if;
 v_parent := (new.raw_app_meta_data->>'elf_parent_id')::uuid;
 v_code := new.raw_app_meta_data->>'elf_login_code';
 if v_parent is null or v_code is null or new.email is distinct from v_code||'@elflympics.invalid' then raise exception 'Invalid family member'; end if;
 perform 1 from auth.users where id=v_parent and email_confirmed_at is not null and coalesce(raw_app_meta_data->>'elf_family_child','false')<>'true' for update;
 if not found then raise exception 'Invalid family owner'; end if;
 select * into v_existing from public.elf_family_members where child_id=new.id;
 if found then
  if v_existing.parent_id is distinct from v_parent or v_existing.login_code is distinct from v_code then raise exception 'Family membership cannot be reassigned';end if;
  return new;
 end if;
 if (select count(*) from public.elf_family_members where parent_id=v_parent)>=5 then raise exception 'Family competitor limit reached';end if;
 insert into public.elf_family_members(child_id,parent_id,login_code) values(new.id,v_parent,v_code);
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_guard_family_email()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if old.raw_app_meta_data->>'elf_family_child'='true' and new.email is distinct from old.email then
 raise exception 'Family competitor email cannot be changed';
 end if;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_family_private.current_competitor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(select 1 from auth.sessions s where s.id::text=v_session and s.user_id=v_user and (s.not_after is null or s.not_after>now())) then raise exception 'Your competitor session has expired. Sign in again.';end if;
 if exists(select 1 from auth.users u where u.id=v_user and u.raw_app_meta_data->>'elf_force_password_change'='true') then raise exception 'Choose a new password before entering the Elflympics.';end if;
 if exists(select 1 from public.elf_family_pins where player_id=v_user)
 or exists(select 1 from public.elf_family_members where parent_id=v_user or child_id=v_user) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id::text=v_session and p.player_id=v_user and d.expires_at>now()) then
   raise exception 'Unlock your competitor profile with its PIN first.';
  end if;
 end if;
 if elf_admin_private.moderation_state(v_user)->>'status'<>'active' then raise exception 'Your account has a participation restriction. See your account notice.' using errcode='42501';end if;
 return v_user;
end $function$
;
CREATE VIEW "public"."event_standings" AS  WITH latest AS (
         SELECT DISTINCT ON (a.player_id, a.event_day) a.player_id,
            a.event_day,
            a.status,
            a.result,
            a.begun_at
           FROM race_attempts a
          ORDER BY a.player_id, a.event_day, (
                CASE
                    WHEN a.event_day = 13 AND a.race_day = '2026-12-13'::date THEN '2026-12-13 00:00:00+00'::timestamp with time zone
                    ELSE a.begun_at
                END) DESC, (
                CASE
                    WHEN a.event_day = 13 AND a.race_day = '2026-12-13'::date THEN a.result
                    ELSE NULL::numeric
                END) DESC NULLS LAST, a.begun_at DESC, a.id DESC
        ), ranked AS (
         SELECT l.event_day AS day,
            l.player_id,
            p.display_name,
            l.result,
            rank() OVER (PARTITION BY l.event_day ORDER BY (
                CASE
                    WHEN e.higher_is_better THEN l.result
                    ELSE NULL::numeric
                END) DESC NULLS LAST, (
                CASE
                    WHEN NOT e.higher_is_better THEN l.result
                    ELSE NULL::numeric
                END)) AS "position",
            count(*) OVER (PARTITION BY l.event_day) AS finishers
           FROM latest l
             JOIN events e ON e.day = l.event_day
             JOIN profiles p ON p.id = l.player_id
          WHERE l.status = 'finished'::text AND elf_admin_private.moderation_eligible(l.player_id)
        ), scored AS (
         SELECT r.day,
            r.player_id,
            r.display_name,
            r.result,
            r."position",
            r.finishers,
                CASE
                    WHEN r.finishers = 1 THEN 100::numeric
                    ELSE GREATEST(1::numeric, round(100::numeric - 99::numeric(40,24) * (r."position" - 1)::numeric / (r.finishers - 1)::numeric, 12))
                END AS exact_points
           FROM ranked r
        ), distinct_values AS (
         SELECT DISTINCT scored.day,
            'result'::text AS kind,
            scored.result AS v
           FROM scored
        UNION ALL
         SELECT DISTINCT scored.day,
            'points'::text AS kind,
            scored.exact_points AS v
           FROM scored
        ), neighbors AS (
         SELECT distinct_values.day,
            distinct_values.kind,
            distinct_values.v,
            lag(distinct_values.v) OVER w AS lo,
            lead(distinct_values.v) OVER w AS hi
           FROM distinct_values
          WINDOW w AS (PARTITION BY distinct_values.day, distinct_values.kind ORDER BY distinct_values.v)
        ), labels AS (
         SELECT neighbors.day,
            neighbors.kind,
            neighbors.v,
            trunc(neighbors.v, ( SELECT min(d.d) AS min
                   FROM generate_series(0, GREATEST(scale(neighbors.v), scale(neighbors.lo), scale(neighbors.hi))) d(d)
                  WHERE trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.lo, d.d) AND trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.hi, d.d)))::text AS label
           FROM neighbors
        )
 SELECT s.day,
    s.player_id,
    s.display_name,
    s.result,
    s."position",
    round(s.exact_points)::integer AS event_points,
    ( SELECT p.avatar_config
           FROM profiles p
          WHERE p.id = s.player_id) AS avatar_config,
    ( SELECT jsonb_build_object('id', f.id, 'name', f.name, 'design', f.design) AS jsonb_build_object
           FROM elf_team_private.members m
             JOIN elf_team_private.flags f ON f.id = m.flag_id
          WHERE m.player_id = s.player_id) AS team_flag,
    s.exact_points,
    rl.label AS result_display,
    pl.label AS event_points_display
   FROM scored s
     LEFT JOIN labels rl ON rl.day = s.day AND rl.kind = 'result'::text AND rl.v = s.result
     LEFT JOIN labels pl ON pl.day = s.day AND pl.kind = 'points'::text AND pl.v = s.exact_points;
CREATE VIEW "public"."overall_standings" AS  WITH sums AS (
         SELECT p.id AS player_id,
            p.display_name,
            COALESCE(sum(e.exact_points), 0::numeric) AS exact_total,
            count(e.day)::integer AS events_finished
           FROM profiles p
             LEFT JOIN event_standings e ON e.player_id = p.id
          WHERE elf_admin_private.moderation_eligible(p.id)
          GROUP BY p.id, p.display_name
        ), distinct_values AS (
         SELECT DISTINCT sums.exact_total AS v
           FROM sums
        ), neighbors AS (
         SELECT distinct_values.v,
            lag(distinct_values.v) OVER (ORDER BY distinct_values.v) AS lo,
            lead(distinct_values.v) OVER (ORDER BY distinct_values.v) AS hi
           FROM distinct_values
        ), labels AS (
         SELECT neighbors.v,
            trunc(neighbors.v, ( SELECT min(d.d) AS min
                   FROM generate_series(0, GREATEST(scale(neighbors.v), scale(neighbors.lo), scale(neighbors.hi))) d(d)
                  WHERE trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.lo, d.d) AND trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.hi, d.d)))::text AS label
           FROM neighbors
        )
 SELECT s.player_id,
    s.display_name,
    round(s.exact_total)::integer AS total_points,
    s.events_finished,
    rank() OVER (ORDER BY s.exact_total DESC) AS "position",
    ( SELECT p.avatar_config
           FROM profiles p
          WHERE p.id = s.player_id) AS avatar_config,
    ( SELECT jsonb_build_object('id', f.id, 'name', f.name, 'design', f.design) AS jsonb_build_object
           FROM elf_team_private.members m
             JOIN elf_team_private.flags f ON f.id = m.flag_id
          WHERE m.player_id = s.player_id) AS team_flag,
    s.exact_total,
    l.label AS total_points_display
   FROM sums s
     LEFT JOIN labels l ON l.v = s.exact_total;
CREATE VIEW "elf_admin_private"."snowball_shot_report" AS  SELECT s.id,
    s.sender,
    s.target,
    s.created_at,
    s.resolved_at,
    s.wiped_at,
    s.seen_at,
    s.hit,
        CASE
            WHEN s.hit IS NOT NULL THEN 'hit'::text
            WHEN c.player_id IS NOT NULL THEN 'refunded'::text
            WHEN s.resolved_at IS NOT NULL THEN 'miss'::text
            ELSE 'pending'::text
        END AS outcome
   FROM elf_admin_private.winter_shots s
     LEFT JOIN elf_admin_private.winter_credits c ON c.player_id = s.sender AND c.kind = 'refund'::text AND c.source = s.id::text;
CREATE VIEW "elf_admin_private"."snowball_player_report" AS  WITH sent AS (
         SELECT snowball_shot_report.sender AS player_id,
            count(*) AS reservations,
            count(*) FILTER (WHERE snowball_shot_report.outcome = ANY (ARRAY['hit'::text, 'miss'::text])) AS thrown,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text) AS hits,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'miss'::text) AS misses,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'pending'::text) AS pending,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'refunded'::text) AS refunded,
            count(DISTINCT snowball_shot_report.target) FILTER (WHERE snowball_shot_report.outcome = ANY (ARRAY['hit'::text, 'miss'::text])) AS opponents_targeted,
            max(snowball_shot_report.created_at) AS last_throw
           FROM elf_admin_private.snowball_shot_report
          GROUP BY snowball_shot_report.sender
        ), received AS (
         SELECT snowball_shot_report.target AS player_id,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text) AS received,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text AND snowball_shot_report.wiped_at IS NULL) AS covered,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text AND snowball_shot_report.wiped_at IS NOT NULL) AS wiped,
            count(*) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text AND snowball_shot_report.seen_at IS NULL) AS unseen,
            count(DISTINCT snowball_shot_report.sender) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text) AS opponents_hit_by,
            max(snowball_shot_report.created_at) FILTER (WHERE snowball_shot_report.outcome = 'hit'::text) AS last_hit
           FROM elf_admin_private.snowball_shot_report
          GROUP BY snowball_shot_report.target
        ), credits AS (
         SELECT winter_credits.player_id,
            sum(winter_credits.amount) FILTER (WHERE winter_credits.kind <> 'refund'::text) AS earned,
            sum(winter_credits.amount) FILTER (WHERE winter_credits.kind = 'refund'::text) AS refunds
           FROM elf_admin_private.winter_credits
          GROUP BY winter_credits.player_id
        ), adjustments AS (
         SELECT snowball_adjustments.player_id,
            sum(snowball_adjustments.delta) FILTER (WHERE snowball_adjustments.delta > 0) AS gifted,
            - sum(snowball_adjustments.delta) FILTER (WHERE snowball_adjustments.delta < 0) AS removed
           FROM elf_admin_private.snowball_adjustments
          GROUP BY snowball_adjustments.player_id
        )
 SELECT p.id,
    p.display_name,
    COALESCE(w.balance, 0) AS balance,
    COALESCE(s.reservations, 0::bigint) AS reservations,
    COALESCE(s.thrown, 0::bigint) AS thrown,
    COALESCE(s.hits, 0::bigint) AS hits,
    COALESCE(s.misses, 0::bigint) AS misses,
    COALESCE(s.pending, 0::bigint) AS pending,
    COALESCE(s.refunded, 0::bigint) AS refunded,
    COALESCE(r.received, 0::bigint) AS received,
    COALESCE(r.covered, 0::bigint) AS covered,
    COALESCE(r.wiped, 0::bigint) AS wiped,
    COALESCE(r.unseen, 0::bigint) AS unseen,
    COALESCE(s.opponents_targeted, 0::bigint) AS opponents_targeted,
    COALESCE(r.opponents_hit_by, 0::bigint) AS opponents_hit_by,
        CASE
            WHEN s.thrown > 0 THEN round(100.0 * s.hits::numeric / s.thrown::numeric, 1)
            ELSE NULL::numeric
        END AS accuracy,
    COALESCE(c.earned, 0::bigint) AS earned,
    COALESCE(c.refunds, 0::bigint) AS refunds,
    COALESCE(a.gifted, 0::bigint) AS gifted,
    COALESCE(a.removed, 0::bigint) AS removed,
    s.last_throw,
    r.last_hit
   FROM profiles p
     LEFT JOIN elf_admin_private.snowball_wallets w ON w.player_id = p.id
     LEFT JOIN sent s ON s.player_id = p.id
     LEFT JOIN received r ON r.player_id = p.id
     LEFT JOIN credits c ON c.player_id = p.id
     LEFT JOIN adjustments a ON a.player_id = p.id;
SET check_function_bodies = on;
-- Synthetic fixture rows only. Install application triggers after seeding to preserve a deterministic starting state.
INSERT INTO auth.users(id,email,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,email_confirmed_at) VALUES ('00000000-0000-4000-8000-000000000001','rehearsal-a@example.invalid','{}','{}',now(),now(),now()),('00000000-0000-4000-8000-000000000002','rehearsal-b@example.invalid','{}','{}',now(),now(),now());
INSERT INTO public.profiles(id,display_name) VALUES ('00000000-0000-4000-8000-000000000001','Rehearsal Elf A'),('00000000-0000-4000-8000-000000000002','Rehearsal Elf B');
UPDATE public.profiles SET avatar_config=avatar_config||'{"hat":3,"hatColor":2,"outfit":5,"outfitColor":2,"boots":1}'::jsonb WHERE id='00000000-0000-4000-8000-000000000002';
INSERT INTO public.events(day,opens_on,game_key,is_published) SELECT i,date '2026-12-01'+(i-1),'rehearsal-'||i,true FROM generate_series(1,24) i;
INSERT INTO public.race_attempts(player_id,event_day,race_day,begun_at,ended_at,status,result) VALUES ('00000000-0000-4000-8000-000000000001',1,'2026-12-01','2026-12-01 12:00Z','2026-12-01 12:02Z','finished',42);
INSERT INTO public.race_attempts(player_id,event_day,race_day,begun_at,sorting_retry_granted) VALUES ('00000000-0000-4000-8000-000000000002',13,'2026-12-13','2026-12-13 12:00Z',true);
INSERT INTO public.elf_family_members(child_id,parent_id,login_code) VALUES ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001',repeat('a',32));
INSERT INTO public.elf_family_devices(token_hash,parent_id) VALUES (repeat('b',64),'00000000-0000-4000-8000-000000000001');
INSERT INTO public.elf_family_pins(player_id,pin_hash) VALUES ('00000000-0000-4000-8000-000000000002','fixture-only');
INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES ('00000000-0000-4000-8000-000000000001',123),('00000000-0000-4000-8000-000000000002',456);
INSERT INTO elf_admin_private.winter_gate(singleton,enabled,enabled_at) VALUES (true,true,now());
INSERT INTO elf_admin_private.winter_credits(player_id,kind,source,amount) VALUES ('00000000-0000-4000-8000-000000000001','event','fixture-only',3);
INSERT INTO elf_admin_private.winter_earned(player_id,collection,milestone,shown_at) VALUES ('00000000-0000-4000-8000-000000000001','fashion',1,now());
INSERT INTO elf_admin_private.winter_featured(player_id,collection,milestone) VALUES ('00000000-0000-4000-8000-000000000001','fashion',1);
INSERT INTO elf_admin_private.winter_shots(id,sender,target,resolved_at,hit) VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',now(),'{"x":0.5,"y":0.5}');
INSERT INTO elf_admin_private.winter_visits(player_id,day,streak) VALUES ('00000000-0000-4000-8000-000000000001','2026-12-01',1);
INSERT INTO elf_admin_private.winter_outfits(player_id) VALUES ('00000000-0000-4000-8000-000000000001');
INSERT INTO elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at) VALUES ('00000000-0000-4000-8000-000000000001','[]',now());
CREATE TRIGGER on_elf_family_email_changed BEFORE UPDATE OF email ON auth.users FOR EACH ROW EXECUTE FUNCTION elf_guard_family_email();
CREATE TRIGGER on_elf_family_member_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION elf_link_family_member();
CREATE TRIGGER on_elf_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION create_elf_profile();
CREATE TRIGGER on_elf_family_member_metadata_updated AFTER UPDATE OF raw_app_meta_data ON auth.users FOR EACH ROW EXECUTE FUNCTION elf_link_family_member();
CREATE TRIGGER elf_validate_competitor_name BEFORE INSERT OR UPDATE OF display_name ON public.profiles FOR EACH ROW EXECUTE FUNCTION elf_validate_competitor_name();
CREATE TRIGGER winter_outfit_count AFTER UPDATE OF avatar_config ON public.profiles FOR EACH ROW EXECUTE FUNCTION elf_admin_private.winter_outfit_trigger();
CREATE TRIGGER winter_capture_placements AFTER INSERT OR UPDATE OF result, status ON public.race_attempts FOR EACH ROW EXECUTE FUNCTION elf_admin_private.winter_capture_placements();
DO $$ BEGIN IF md5(pg_get_functiondef('public.begin_elf_race(integer)'::regprocedure)) <> 'd0991f972c0a384727b9539f8e4a86e4' THEN RAISE EXCEPTION 'Reconstructed baseline function hash mismatch'; END IF; END $$;
