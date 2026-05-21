/**
 * Drizzle ORM schema for Halftone — Neon Postgres + pgvector.
 * Matches ARCHITECTURE.md §5.1 exactly.
 * Extensions required: pgvector, pg_trgm, uuid-ossp
 */

import {
  bigint,
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

// ---------------------------------------------------------------------------
// Custom vector type for pgvector
// ---------------------------------------------------------------------------

const vector = (name: string, dims: number) =>
  customType<{ data: number[]; driverData: string }>({
    dataType() {
      return `vector(${dims})`;
    },
    toDriver(value: number[]): string {
      return `[${value.join(',')}]`;
    },
    fromDriver(value: string): number[] {
      return value.slice(1, -1).split(',').map(Number);
    },
  })(name);

// ---------------------------------------------------------------------------
// Catalog tables
// ---------------------------------------------------------------------------

export const artist = pgTable(
  'artist',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    mbid: text('mbid').unique(),
    imageUrl: text('image_url'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('artist_name_trgm_idx').on(t.name)],
);

export const album = pgTable(
  'album',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    artistId: uuid('artist_id').references(() => artist.id),
    year: integer('year'),
    artworkUrl: text('artwork_url'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('album_title_trgm_idx').on(t.title)],
);

export const track = pgTable(
  'track',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    durationMs: integer('duration_ms').notNull(),
    isrc: text('isrc').unique(),
    mbid: text('mbid'),
    primaryArtistId: uuid('primary_artist_id').references(() => artist.id),
    albumId: uuid('album_id').references(() => album.id),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('track_title_trgm_idx').on(t.title),
    index('track_isrc_idx').on(t.isrc),
    index('track_mbid_idx').on(t.mbid),
  ],
);

export const providerRef = pgTable(
  'provider_ref',
  {
    trackId: uuid('track_id')
      .notNull()
      .references(() => track.id, { onDelete: 'cascade' }),
    providerId: text('provider_id').notNull(),
    externalId: text('external_id').notNull(),
    capabilities: jsonb('capabilities').notNull().default({}),
  },
  (t) => [
    primaryKey({ columns: [t.trackId, t.providerId] }),
    index('provider_ref_provider_external_idx').on(t.providerId, t.externalId),
  ],
);

// ---------------------------------------------------------------------------
// Audio analysis (immutable per track per model version)
// ---------------------------------------------------------------------------

export const audioFeatures = pgTable('audio_features', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  bpm: doublePrecision('bpm'),
  key: text('key'),
  mode: text('mode'),
  danceability: doublePrecision('danceability'),
  energy: doublePrecision('energy'),
  loudnessLufs: doublePrecision('loudness_lufs'),
  instrumentalness: doublePrecision('instrumentalness'),
  moodTags: text('mood_tags').array(),
  computedAt: timestamp('computed_at').notNull().defaultNow(),
});

export const embeddingMert = pgTable(
  'embedding_mert',
  {
    trackId: uuid('track_id')
      .primaryKey()
      .references(() => track.id, { onDelete: 'cascade' }),
    vec: vector('vec', 768).notNull(),
    modelVersion: text('model_version').notNull(),
    computedAt: timestamp('computed_at').notNull().defaultNow(),
  },
  // HNSW index defined via migration SQL — drizzle-kit doesn't support it natively
);

export const embeddingClap = pgTable('embedding_clap', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  vec: vector('vec', 512).notNull(),
  modelVersion: text('model_version').notNull(),
  computedAt: timestamp('computed_at').notNull().defaultNow(),
});

export const stems = pgTable('stems', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  vocalsUrl: text('vocals_url'),
  drumsUrl: text('drums_url'),
  bassUrl: text('bass_url'),
  otherUrl: text('other_url'),
  modelVersion: text('model_version').notNull(),
  computedAt: timestamp('computed_at').notNull().defaultNow(),
});

export const fingerprint = pgTable('fingerprint', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  chromaprint: text('chromaprint').notNull(),
  indexedAt: timestamp('indexed_at').notNull().defaultNow(),
});

export const lyrics = pgTable('lyrics', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  source: text('source').notNull(),
  synced: jsonb('synced'),
  plain: text('plain'),
  lang: text('lang'),
  computedAt: timestamp('computed_at').notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// User tables
// ---------------------------------------------------------------------------

export const user = pgTable('user', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  // Better Auth fields
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    providerId: text('provider_id').notNull(),
    accountId: text('account_id').notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    expiresAt: timestamp('expires_at'),
    password: text('password'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [unique().on(t.providerId, t.accountId)],
);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const oauthLink = pgTable(
  'oauth_link',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(), // apple_music | spotify_readonly | subsonic | lastfm | listenbrainz
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    expiresAt: timestamp('expires_at'),
    scopes: text('scopes').array(),
    meta: jsonb('meta'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.kind] })],
);

export const prefs = pgTable('prefs', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  audio: jsonb('audio').default({}),
  visualizer: jsonb('visualizer').default({}),
  dj: jsonb('dj').default({}),
  notifications: jsonb('notifications').default({}),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const tasteVector = pgTable('taste_vector', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  vec: vector('vec', 768).notNull(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  nListens: integer('n_listens').notNull().default(0),
});

// ---------------------------------------------------------------------------
// Listening tables
// ---------------------------------------------------------------------------

export const listen = pgTable(
  'listen',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    trackId: uuid('track_id')
      .notNull()
      .references(() => track.id),
    providerId: text('provider_id').notNull(),
    startedAt: timestamp('started_at').notNull().defaultNow(),
    durationMs: integer('duration_ms'),
    completion: doublePrecision('completion'),
    source: text('source'), // dj | library | search | adventure | ...
  },
  (t) => [index('listen_user_started_idx').on(t.userId, t.startedAt)],
);

export const favorite = pgTable(
  'favorite',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    trackId: uuid('track_id')
      .notNull()
      .references(() => track.id),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.trackId] })],
);

export const playlist = pgTable('playlist', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  isPublic: boolean('is_public').notNull().default(false),
  parentId: uuid('parent_id'), // branching support
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const playlistTrack = pgTable(
  'playlist_track',
  {
    playlistId: uuid('playlist_id')
      .notNull()
      .references(() => playlist.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    trackId: uuid('track_id')
      .notNull()
      .references(() => track.id),
    addedAt: timestamp('added_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.playlistId, t.position] })],
);

// ---------------------------------------------------------------------------
// AI tables
// ---------------------------------------------------------------------------

export const trackCard = pgTable('track_card', {
  trackId: uuid('track_id')
    .primaryKey()
    .references(() => track.id, { onDelete: 'cascade' }),
  content: jsonb('content').notNull(),
  model: text('model').notNull(),
  generatedAt: timestamp('generated_at').notNull().defaultNow(),
});

export const recommendation = pgTable(
  'recommendation',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    trackId: uuid('track_id')
      .notNull()
      .references(() => track.id),
    seedTrackId: uuid('seed_track_id').references(() => track.id),
    similarity: doublePrecision('similarity'),
    cluster: text('cluster'),
    novelty: doublePrecision('novelty'),
    source: text('source'),
    explanation: text('explanation'), // cached at rec-compute time
    generatedAt: timestamp('generated_at').notNull().defaultNow(),
  },
  (t) => [index('rec_user_generated_idx').on(t.userId, t.generatedAt)],
);

export const djSession = pgTable('dj_session', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  openedAt: timestamp('opened_at').notNull().defaultNow(),
  closedAt: timestamp('closed_at'),
  persona: text('persona'),
  promptCacheId: text('prompt_cache_id'),
});

export const djTurn = pgTable(
  'dj_turn',
  {
    sessionId: uuid('session_id')
      .notNull()
      .references(() => djSession.id, { onDelete: 'cascade' }),
    idx: integer('idx').notNull(),
    role: text('role').notNull(),
    content: jsonb('content').notNull(),
    toolCalls: jsonb('tool_calls'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.idx] })],
);

// ---------------------------------------------------------------------------
// Type exports for use across the codebase
// ---------------------------------------------------------------------------

export type Track = typeof track.$inferSelect;
export type TrackInsert = typeof track.$inferInsert;
export type Artist = typeof artist.$inferSelect;
export type Album = typeof album.$inferSelect;
export type User = typeof user.$inferSelect;
export type Listen = typeof listen.$inferSelect;
export type Recommendation = typeof recommendation.$inferSelect;
export type DjSession = typeof djSession.$inferSelect;
export type DjTurn = typeof djTurn.$inferSelect;
export type TrackCard = typeof trackCard.$inferSelect;
