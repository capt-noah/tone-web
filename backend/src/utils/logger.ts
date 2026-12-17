import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Strict ANSI Color Palette
const C_GREEN = '\x1b[32m';
const C_BLUE = '\x1b[34m';
const C_YELLOW = '\x1b[33m';
const C_RED = '\x1b[31m';
const C_CYAN = '\x1b[36m';
const C_RESET = '\x1b[0m';

const LOG_DIR = path.resolve(__dirname, '../../storage/logs');
const MAX_LOG_SIZE = 10 * 1024 * 1024; // 10 MB per log file to protect 5 GB disk quota
const MAX_BACKUP_FILES = 5;

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function getTimestamp(): string {
  const now = new Date();
  const pad = (n: number, z = 2) => n.toString().padStart(z, '0');
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  const ms = pad(now.getMilliseconds(), 3);
  return `${h}:${m}:${s}.${ms}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}

function stripAnsi(text: string): string {
  // Strips standard ANSI terminal escape sequences
  return text.replace(/\x1b\[[0-9;]*m/g, '');
}

function rotateLogFileIfNeeded(filePath: string): void {
  try {
    if (!fs.existsSync(filePath)) return;
    const stat = fs.statSync(filePath);
    if (stat.size >= MAX_LOG_SIZE) {
      for (let i = MAX_BACKUP_FILES - 1; i >= 1; i--) {
        const oldFile = `${filePath}.${i}`;
        const newFile = `${filePath}.${i + 1}`;
        if (fs.existsSync(oldFile)) {
          if (i === MAX_BACKUP_FILES - 1) {
            fs.unlinkSync(oldFile);
          } else {
            fs.renameSync(oldFile, newFile);
          }
        }
      }
      fs.renameSync(filePath, `${filePath}.1`);
    }
  } catch (err) {
    console.error(`[Logger] Failed to rotate log file ${filePath}:`, err);
  }
}

function appendToLogFile(filename: string, rawLine: string): void {
  try {
    const filePath = path.join(LOG_DIR, filename);
    rotateLogFileIfNeeded(filePath);
    const cleanLine = stripAnsi(rawLine) + '\n';
    fs.appendFileSync(filePath, cleanLine, 'utf8');
  } catch (err) {
    console.error(`[Logger] Failed writing to ${filename}:`, err);
  }
}

function printLine(color: string, tag: string, message: string, filename?: string): string {
  const line = `[${getTimestamp()}] [${tag}] ${message}`;
  console.log(`${color}${line}${C_RESET}`);
  if (filename) {
    appendToLogFile(filename, line);
  }
  return line;
}

export const logger = {
  // General whole-line Green
  success(tag: string, message: string, filename = 'server.log'): void {
    printLine(C_GREEN, tag, message, filename);
  },

  // General whole-line Blue
  info(tag: string, message: string, filename = 'server.log'): void {
    printLine(C_BLUE, tag, message, filename);
  },

  // General whole-line Yellow
  warn(tag: string, message: string, filename = 'server.log'): void {
    printLine(C_YELLOW, tag, message, filename);
  },

  // General whole-line Red
  error(tag: string, message: string, error?: any, filename = 'server.log'): void {
    let errStr = '';
    if (error) {
      errStr = error?.stack ? ` | ${error.stack}` : error?.message ? ` | ${error.message}` : ` | ${String(error)}`;
    }
    printLine(C_RED, tag, `${message}${errStr}`, filename);
  },

  // Dedicated Database Transaction Logger (Cyan [DB] with Green/Red status)
  db(query: string, durationMs?: number, error?: any): void {
    const durationStr = durationMs !== undefined ? ` (${durationMs}ms)` : '';
    let statusColor = C_CYAN;
    let statusText = '';

    if (error) {
      statusColor = C_RED;
      statusText = ` FAILED: ${error?.message || error}`;
    } else if (durationMs !== undefined) {
      statusColor = C_GREEN;
      statusText = ` OK`;
    }

    // Single-line sanitized query
    const cleanQuery = query.replace(/\s+/g, ' ').trim();
    const consoleLine = `[${getTimestamp()}] ${C_CYAN}[DB]${C_RESET} ${cleanQuery}${statusColor}${statusText}${durationStr}${C_RESET}`;
    console.log(consoleLine);

    // Save to isolated db.log
    const diskLine = `[${getTimestamp()}] [DB] ${cleanQuery}${statusText}${durationStr}`;
    appendToLogFile('db.log', diskLine);
  },

  // Dedicated Background Sync Worker Logger (Isolated in sync.log)
  sync(tag: string, message: string, status: 'info' | 'success' | 'warn' | 'error' = 'info', error?: any): void {
    let color = C_BLUE;
    if (status === 'success') color = C_GREEN;
    else if (status === 'warn') color = C_YELLOW;
    else if (status === 'error') color = C_RED;

    let errStr = '';
    if (error) {
      errStr = error?.stack ? ` | ${error.stack}` : error?.message ? ` | ${error.message}` : ` | ${String(error)}`;
    }

    printLine(color, tag, `${message}${errStr}`, 'sync.log');
  },

  // Inbound HTTP Request Logger (Blue for routing, Green for 2xx, Yellow for 3xx, Red for 4xx/5xx)
  http(req: Request, res: Response, durationMs: number): void {
    const status = res.statusCode;
    const method = req.method;
    const url = req.originalUrl || req.url;

    // Detect device
    const ua = (req.headers['user-agent'] || '').toLowerCase();
    let device = 'Client';
    if (ua.includes('iphone')) device = 'iPhone';
    else if (ua.includes('ipad')) device = 'iPad';
    else if (ua.includes('macintosh')) device = 'Mac';
    else if (ua.includes('android')) device = 'Android';

    // Client IP
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '-';
    const ip = typeof rawIp === 'string' ? rawIp.split(',')[0].trim() : String(rawIp);

    // Response length
    const contentLength = res.getHeader('content-length');
    const sizeStr = contentLength ? `${formatBytes(Number(contentLength))} ` : '';
    const reqId = (req as any).id || (req.headers['x-request-id'] as string) || '';
    const reqIdStr = reqId ? `[${reqId}] ` : '';

    const summary = `${reqIdStr}${method} ${url} ${status} ${durationMs}ms ${sizeStr}${device} ${ip}`;

    // Terminal display: Blue for [HTTP], status colored based on result
    let statusColor = C_GREEN;
    if (status >= 400) statusColor = C_RED;
    else if (status >= 300) statusColor = C_YELLOW;

    const consoleLine = `[${getTimestamp()}] ${C_BLUE}[HTTP]${C_RESET} ${summary}`;
    console.log(`${statusColor}${consoleLine}${C_RESET}`);

    // Disk write to isolated server.log
    appendToLogFile('server.log', `[${getTimestamp()}] [HTTP] ${summary}`);
  },
};
