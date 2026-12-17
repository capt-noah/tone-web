import 'dotenv/config';
import { drizzle } from "drizzle-orm/postgres-js";
import { type Logger } from "drizzle-orm";
import postgres from "postgres";
import * as schema from "./schema";
import { logger } from "./utils/logger";

const databaseUrl = process.env.DATABASE_URL || '';
const useSsl = process.env.DATABASE_SSL === 'true' || (databaseUrl.includes('sslmode=require') || databaseUrl.includes('supabase.co'));

class DatabaseQueryLogger implements Logger {
  logQuery(query: string, params: unknown[]): void {
    const formattedParams = params && params.length > 0 ? ` [${params.map(p => typeof p === 'string' ? `'${p}'` : String(p)).join(', ')}]` : '';
    logger.db(`${query}${formattedParams}`);
  }
}

const client = postgres(databaseUrl, { 
  ssl: useSsl ? "require" : false,
  max: 10,
});

export const db = drizzle(client, { 
  schema,
  logger: new DatabaseQueryLogger()
});
