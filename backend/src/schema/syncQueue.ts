import { pgTable, uuid, text, timestamp, integer } from "drizzle-orm/pg-core";
import { users } from "./users";

export const syncQueue = pgTable("sync_queue", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  source: text("source").default("telegram"),
  fileId: text("file_id"),
  coverId: text("cover_id"),
  title: text("title"),
  artist: text("artist"),
  albumTitle: text("album_title"),
  status: text("status").default("pending"),
  audioData: text("audio_data"),
  requestId: text("request_id"),
  errorMessage: text("error_message"),
  errorStack: text("error_stack"),
  attempts: integer("attempts").default(0),
  durationMs: integer("duration_ms"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
