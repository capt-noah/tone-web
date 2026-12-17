import {
  mysqlTable,
  varchar,
  text,
  longtext,
  int,
  tinyint,
  timestamp,
  date,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

// ── 1. users ─────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  telegramId: varchar("telegram_id", { length: 64 }).unique(),
  username: varchar("username", { length: 191 }).unique().notNull(),
  email: varchar("email", { length: 191 }).unique(),
  hashedPassword: varchar("hashed_password", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  profilePhoto: varchar("profile_photo", { length: 500 }),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// ── 2. artists ───────────────────────────────────────────────────────────────
export const artists = mysqlTable("artists", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar("name", { length: 255 }).notNull().unique(),
  bio: text("bio"),
  profilePhoto: varchar("profile_photo", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── 3. albums ────────────────────────────────────────────────────────────────
export const albums = mysqlTable("albums", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  artistId: varchar("artist_id", { length: 36 }).references(() => artists.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  coverArt: varchar("cover_art", { length: 500 }),
  releaseDate: date("release_date"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  unq: uniqueIndex("idx_album_artist_title").on(table.artistId, table.title),
}));

// ── 4. music ─────────────────────────────────────────────────────────────────
export const music = mysqlTable("music", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  uploaderId: varchar("uploader_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }),
  albumId: varchar("album_id", { length: 36 }).references(() => albums.id, { onDelete: "set null" }),
  audioFileId: varchar("audio_file_id", { length: 500 }).notNull(),
  coverFileId: varchar("cover_file_id", { length: 500 }),
  title: varchar("title", { length: 255 }).notNull(),
  durationSec: int("duration_sec").notNull(),
  mimeType: varchar("mime_type", { length: 100 }),
  fileSize: int("file_size").notNull(),
  plays: int("plays").default(0),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
}, (table) => ({
  albumIdx: index("idx_music_album").on(table.albumId),
}));

// ── 5. music_artists ─────────────────────────────────────────────────────────
export const musicArtists = mysqlTable("music_artists", {
  musicId: varchar("music_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }).notNull(),
  artistId: varchar("artist_id", { length: 36 }).references(() => artists.id, { onDelete: "cascade" }).notNull(),
  isPrimary: tinyint("is_primary").default(0),
}, (table) => ({
  pk: primaryKey({ columns: [table.musicId, table.artistId] }),
}));

// ── 6. playlists ─────────────────────────────────────────────────────────────
export const playlists = mysqlTable("playlists", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  ownerId: varchar("owner_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  isPublic: tinyint("is_public").default(1),
  coverArt: varchar("cover_art", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  ownerIdx: index("idx_playlist_owner").on(table.ownerId),
}));

// ── 7. playlist_songs ────────────────────────────────────────────────────────
export const playlistSongs = mysqlTable("playlist_songs", {
  playlistId: varchar("playlist_id", { length: 36 }).references(() => playlists.id, { onDelete: "cascade" }).notNull(),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }).notNull(),
  addedAt: timestamp("added_at").defaultNow(),
  rank: int("rank"),
}, (table) => ({
  pk: primaryKey({ columns: [table.playlistId, table.songId] }),
}));

// ── 8. likes ─────────────────────────────────────────────────────────────────
export const likes = mysqlTable("likes", {
  userId: varchar("user_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.songId] }),
  userIdIdx: index("idx_likes_user").on(table.userId),
}));

// ── 9. listening_history ─────────────────────────────────────────────────────
export const listeningHistory = mysqlTable("listening_history", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }),
  playedAt: timestamp("played_at").defaultNow(),
  durationListenedSec: int("duration_listened_sec"),
}, (table) => ({
  userIdIdx: index("idx_history_user").on(table.userId),
}));

// ── 10. play_history ─────────────────────────────────────────────────────────
export const playHistory = mysqlTable("play_history", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  playedAt: timestamp("played_at").defaultNow(),
});

// ── 11. playback_states ──────────────────────────────────────────────────────
export const playbackStates = mysqlTable("playback_states", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).unique().references(() => users.id, { onDelete: "cascade" }).notNull(),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "set null" }),
  positionMs: int("position_ms").default(0),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
}, (table) => ({
  userIndex: index("idx_playback_states_user").on(table.userId),
}));

// ── 12. sessions ─────────────────────────────────────────────────────────────
export const sessions = mysqlTable("sessions", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("idx_sessions_user_id").on(table.userId),
}));

// ── 13. sync_queue ───────────────────────────────────────────────────────────
export const syncQueue = mysqlTable("sync_queue", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).references(() => users.id, { onDelete: "cascade" }),
  source: varchar("source", { length: 32 }).default("telegram"),
  fileId: varchar("file_id", { length: 500 }),
  coverId: varchar("cover_id", { length: 500 }),
  title: varchar("title", { length: 255 }),
  artist: varchar("artist", { length: 255 }),
  albumTitle: varchar("album_title", { length: 255 }),
  status: varchar("status", { length: 32 }).default("pending"),
  audioData: longtext("audio_data"),
  requestId: varchar("request_id", { length: 100 }),
  errorMessage: text("error_message"),
  errorStack: text("error_stack"),
  attempts: int("attempts").default(0),
  durationMs: int("duration_ms"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ── 14. top_tracks ───────────────────────────────────────────────────────────
export const topTracks = mysqlTable("top_tracks", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  songId: varchar("song_id", { length: 36 }).references(() => music.id, { onDelete: "cascade" }).notNull(),
  rank: int("rank").notNull(),
  asOf: timestamp("as_of").defaultNow(),
});
