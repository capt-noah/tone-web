import { getNextBatch, updateSyncStatus } from './sync.service';
import { saveMusic, findOrCreateArtist, findOrCreateAlbum } from './songs.service';
import { searchDeezerTrack, downloadAndDecryptTrack } from './deezer.service';
import { bot } from '../config';
import fetch from 'node-fetch';
import { parseBuffer } from 'music-metadata';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORAGE_DIR = path.resolve(__dirname, '../../storage/tracks');

if (!fs.existsSync(STORAGE_DIR)) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

let isWorkerRunning = false;

/**
 * Triggers the worker to start processing if it's not already running.
 * This is the "Event-Driven" part of the pipeline.
 */
export async function notifyWorker() {
  if (isWorkerRunning) {
    logger.sync('WORKER', 'Worker already running | continuing queue drain', 'info');
    return;
  }
  
  logger.sync('WORKER', 'Starting queue worker loop', 'info');
  startWorkerLoop();
}

/**
 * The main worker loop that drains the queue in controlled batches of 10.
 */
async function startWorkerLoop() {
  isWorkerRunning = true;
  
  try {
    while (true) {
      // 1. Fetch a batch of 10 songs
      const batch = await getNextBatch(10);
      
      if (batch.length === 0) {
        logger.sync('WORKER', 'Queue empty | worker standing by', 'info');
        break;
      }
      
      logger.sync('BATCH', `Processing batch of ${batch.length} tracks`, 'info');
      
      // 2. Process each track sequentially in this batch
      for (const item of batch) {
        const trackStartTime = Date.now();
        await updateSyncStatus(item.id, 'processing');
        
        try {
          if (item.source === 'spotify') {
            // === Spotify / Deezer Ingestion Pipeline ===
            const songTitle = (item.title || 'Untitled').trim();
            const artistName = (item.artist || 'Unknown Artist').trim();

            logger.sync('SPOTIFY', `Resolving track "${songTitle}" by "${artistName}" (queue_id: ${item.id})`, 'info');

            // 1. Search Deezer catalog
            const deezerTrack = await searchDeezerTrack(songTitle, artistName);
            if (!deezerTrack) {
              throw new Error(`Track "${songTitle}" by "${artistName}" not found on Deezer catalog`);
            }

            // 2. Download and decrypt full audio stream
            const downloadResult = await downloadAndDecryptTrack(deezerTrack.id);
            if (!downloadResult) {
              throw new Error(`Failed to decrypt audio stream for "${songTitle}" (Deezer ID: ${deezerTrack.id})`);
            }

            const { audioBuffer, metadata } = downloadResult;

            // 3. Save to local server storage
            const localId = `track-${crypto.randomUUID()}`;
            const localFilename = `${localId}.mp3`;
            const localPath = path.join(STORAGE_DIR, localFilename);
            fs.writeFileSync(localPath, audioBuffer);

            // 4. Register artist and album in database
            const artistId = await findOrCreateArtist(metadata.artist || artistName);
            let albumId: string | undefined = undefined;
            if (metadata.albumTitle && metadata.albumTitle.toLowerCase() !== 'single') {
              albumId = await findOrCreateAlbum(metadata.albumTitle, artistId, deezerTrack.artworkURL || item.coverId || undefined);
            }

            const effectiveUserId = item.userId || '00000000-0000-0000-0000-000000000000';
            await saveMusic(
              effectiveUserId,
              localId,
              item.coverId || deezerTrack.artworkURL || null,
              {
                title: metadata.title || songTitle,
                duration: metadata.duration || 0,
                mime_type: 'audio/mpeg',
                file_size: audioBuffer.length
              },
              albumId,
              artistId
            );

            const durationMs = Date.now() - trackStartTime;
            await updateSyncStatus(item.id, 'completed', undefined, durationMs);
            logger.sync('SUCCESS', `Spotify track synced: "${metadata.title}" by "${metadata.artist}" in ${durationMs}ms (id: ${item.id})`, 'success');

          } else {
            // === Telegram Ingestion Pipeline ===
            if (!item.fileId) {
              throw new Error(`Missing Telegram fileId for queue item ${item.id}`);
            }

            const audioData = JSON.parse(item.audioData || '{}');
            let artistName = (item.artist || audioData.performer || '').trim();
            let albumName = (item.albumTitle || audioData.album || '').trim();
            let songTitle = (item.title || audioData.title || '').trim();

            // Inspect the actual audio file stream from Telegram to extract embedded ID3 tags
            try {
              const fileLink = await bot.getFileLink(item.fileId);
              const rangeRes = await fetch(fileLink, { headers: { Range: 'bytes=0-262143' } });
              if (rangeRes.ok || rangeRes.status === 206) {
                const audioBuf = await rangeRes.buffer();
                const parsed = await parseBuffer(audioBuf);
                if (parsed.common.album && parsed.common.album.trim().length > 0) {
                  albumName = parsed.common.album.trim();
                }
                if (parsed.common.artist && parsed.common.artist.trim().length > 0 && !artistName) {
                  artistName = parsed.common.artist.trim();
                }
                if (parsed.common.title && parsed.common.title.trim().length > 0 && !songTitle) {
                  songTitle = parsed.common.title.trim();
                }
              }
            } catch (id3Err) {
              logger.sync('WARN', `Could not inspect ID3 tags for file=${item.fileId}`, 'warn');
            }

            if (!artistName) artistName = 'Unknown Artist';
            if (!songTitle) songTitle = 'Untitled';
            audioData.title = songTitle;
            audioData.performer = artistName;

            const artistId = await findOrCreateArtist(artistName);
            let albumId: string | undefined = undefined;

            if (albumName && albumName.toLowerCase() !== 'standalone tracks' && albumName.toLowerCase() !== 'single') {
              albumId = await findOrCreateAlbum(albumName, artistId, item.coverId || undefined);
            }

            const effectiveUserId = item.userId || '00000000-0000-0000-0000-000000000000';
            await saveMusic(
              effectiveUserId,
              item.fileId,
              item.coverId ?? null,
              audioData,
              albumId,
              artistId
            );
            
            const durationMs = Date.now() - trackStartTime;
            await updateSyncStatus(item.id, 'completed', undefined, durationMs);
            logger.sync('SUCCESS', `Telegram track synced: "${songTitle}" by "${artistName}" in ${durationMs}ms (id: ${item.id})`, 'success');
          }
        } catch (error: any) {
          // GRACEFUL RECOVERY: Record error details in the DB row and log file, then proceed to the next song!
          const durationMs = Date.now() - trackStartTime;
          await updateSyncStatus(item.id, 'failed', error, durationMs);
          logger.sync('FAIL', `Track failed: "${item.title || 'Untitled'}" (queue_id: ${item.id}) in ${durationMs}ms`, 'error', error);
          // Loop continues seamlessly to the next item
        }
      }
      
      // Pause 800ms between batches to let the host breathe
      await new Promise(resolve => setTimeout(resolve, 800));
    }
  } catch (error) {
    logger.sync('FATAL', 'Fatal worker loop error', 'error', error);
  } finally {
    isWorkerRunning = false;
  }
}
