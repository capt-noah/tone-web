import { db } from '../db';
import { syncQueue } from '../schema';
import { eq, inArray, sql } from 'drizzle-orm';
import { logger } from '../utils/logger';

export interface EnqueueTrackInput {
  title: string;
  artist?: string;
  albumTitle?: string;
  coverUrl?: string;
  duration?: number;
}

export async function enqueueMusic(
  userId: string,
  fileId: string,
  coverId: string | null,
  title: string | null,
  audioData: any
) {
  const [record] = await db.insert(syncQueue).values({
    userId,
    source: 'telegram',
    fileId,
    coverId,
    title,
    artist: audioData?.performer || null,
    albumTitle: audioData?.album || null,
    audioData: JSON.stringify(audioData),
    status: 'pending',
  }).returning();
  
  logger.sync('ENQUEUE', `Telegram track enqueued: "${title || 'Untitled'}" (id: ${record?.id})`, 'info');
  return record;
}

export async function enqueueSpotifyBatch(
  userId: string | null,
  tracks: EnqueueTrackInput[],
  requestId?: string
) {
  if (tracks.length === 0) return [];

  const valuesToInsert = tracks.map(t => ({
    userId: userId || null,
    source: 'spotify',
    title: t.title.trim(),
    artist: t.artist?.trim() || null,
    albumTitle: t.albumTitle?.trim() || null,
    coverId: t.coverUrl || null,
    audioData: JSON.stringify({ duration: t.duration || 0, coverUrl: t.coverUrl }),
    status: 'pending',
    requestId: requestId || null,
    attempts: 0,
  }));

  const inserted = await db.insert(syncQueue).values(valuesToInsert).returning();
  logger.sync('ENQUEUE', `Spotify batch enqueued: ${inserted.length} tracks (req: ${requestId || 'none'})`, 'info');
  return inserted;
}

export async function getNextBatch(limit = 10) {
  return await db.select()
    .from(syncQueue)
    .where(eq(syncQueue.status, 'pending'))
    .limit(limit);
}

export async function updateSyncStatus(
  id: string,
  status: 'pending' | 'processing' | 'completed' | 'failed',
  error?: any,
  durationMs?: number
) {
  const updateData: any = {
    status,
    updatedAt: new Date(),
    attempts: sql`${syncQueue.attempts} + 1`,
  };

  if (durationMs !== undefined) {
    updateData.durationMs = durationMs;
  }

  if (error) {
    updateData.errorMessage = error?.message ? String(error.message) : String(error);
    updateData.errorStack = error?.stack ? String(error.stack) : null;
  } else if (status === 'completed') {
    updateData.errorMessage = null;
    updateData.errorStack = null;
  }

  await db.update(syncQueue)
    .set(updateData)
    .where(eq(syncQueue.id, id));
}

export async function getBatchStatus(ids: string[]) {
  if (ids.length === 0) return { total: 0, completed: 0, pending: 0, processing: 0, failed: 0, tracks: [] };

  const records = await db.select()
    .from(syncQueue)
    .where(inArray(syncQueue.id, ids));

  let completed = 0;
  let pending = 0;
  let processing = 0;
  let failed = 0;

  for (const r of records) {
    if (r.status === 'completed') completed++;
    else if (r.status === 'processing') processing++;
    else if (r.status === 'failed') failed++;
    else pending++;
  }

  return {
    total: ids.length,
    completed,
    pending,
    processing,
    failed,
    tracks: records.map(r => ({
      id: r.id,
      title: r.title,
      artist: r.artist,
      status: r.status,
      errorMessage: r.errorMessage,
      durationMs: r.durationMs,
    }))
  };
}

export async function clearCompletedSyncs() {
  await db.delete(syncQueue).where(eq(syncQueue.status, 'completed'));
}
