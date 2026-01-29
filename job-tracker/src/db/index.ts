import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Database connection
const connectionString = process.env.DATABASE_URL!;

// For query operations
const queryClient = postgres(connectionString, {
  prepare: false,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// For migrations
const migrationClient = postgres(connectionString, {
  max: 1,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Drizzle ORM instance
export const db = drizzle(queryClient, { schema });

// Export for migrations
export { migrationClient };

// Re-export schema
export * from './schema';
