import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaNeon } from "@prisma/adapter-neon";
import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

function isNeonConnection(url: string): boolean {
  try {
    return new URL(url).hostname.endsWith(".neon.tech");
  } catch {
    return false;
  }
}

// Neon's serverless driver is specific to Neon-hosted databases. Self-hosted
// production deployments (including Heroku Postgres) must use the standard
// PostgreSQL adapter even though NODE_ENV is "production".
const adapter = isNeonConnection(connectionString)
  ? new PrismaNeon({ connectionString })
  : new PrismaPg({
      connectionString,
      ...(process.env.DATABASE_SSL === "true" && {
        ssl: { rejectUnauthorized: false },
      }),
    });

const prisma = new PrismaClient({ adapter });

export { prisma };
