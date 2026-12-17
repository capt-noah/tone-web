import { Router } from 'express';
import { enqueueSpotifyBatch, getBatchStatus } from '../services/sync.service';
import { notifyWorker } from '../services/sync_worker';
import { validateSessionWithUser } from '../services/session.service';
import { db } from '../db';
import { syncQueue } from '../schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

const router = Router();

// Optional authentication
const optionalAuth = async (req: any, res: any, next: any) => {
  let sessionId = req.cookies?.session_id;
  if (!sessionId) {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      sessionId = authHeader.substring(7).trim();
    }
  }
  if (sessionId) {
    try {
      const authResult = await validateSessionWithUser(sessionId);
      if (authResult) req.user = authResult.user;
    } catch (e) {}
  }
  next();
};

/**
 * POST /api/sync/enqueue-spotify
 * Submits an entire Spotify playlist/album into the backend queue in a single transaction.
 */
router.post('/enqueue-spotify', optionalAuth, async (req: any, res: any) => {
  const { tracks } = req.body;

  if (!Array.isArray(tracks) || tracks.length === 0) {
    return res.status(400).json({ error: 'Tracks array is required and must not be empty' });
  }

  const userId = req.user?.id || null;
  const requestId = req.id || (req.headers['x-request-id'] as string) || crypto.randomUUID();

  try {
    const inserted = await enqueueSpotifyBatch(userId, tracks, requestId);
    // Asynchronously kick off the background worker
    notifyWorker();

    return res.status(202).json({
      success: true,
      message: `Enqueued ${inserted.length} tracks for processing`,
      queueIds: inserted.map(item => item.id),
      batchId: requestId,
    });
  } catch (error: any) {
    console.error('[SyncRoute] Failed to enqueue Spotify tracks:', error);
    return res.status(500).json({ error: 'Failed to enqueue tracks', details: error?.message });
  }
});

/**
 * GET /api/sync/batch-status?ids=uuid1,uuid2
 * Polls the current state of a batch of queued tracks.
 */
router.get('/batch-status', async (req: any, res: any) => {
  const idsQuery = req.query.ids as string;
  if (!idsQuery) {
    return res.status(400).json({ error: 'Query parameter "ids" (comma-separated UUIDs) is required' });
  }

  const ids = idsQuery.split(',').map(s => s.trim()).filter(Boolean);
  try {
    const status = await getBatchStatus(ids);
    return res.json(status);
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to check batch status', details: error?.message });
  }
});

/**
 * GET /api/sync/trace/:id
 * Retrieves the exact database record and error stack for a single queue item.
 */
router.get('/trace/:id', async (req: any, res: any) => {
  const queueId = req.params.id;
  if (!queueId) return res.status(400).json({ error: 'Queue ID is required' });

  try {
    const [record] = await db.select().from(syncQueue).where(eq(syncQueue.id, queueId)).limit(1);
    if (!record) {
      return res.status(404).json({ error: 'Queue record not found' });
    }
    return res.json(record);
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve queue record', details: error?.message });
  }
});

export default router;
