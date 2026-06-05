import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../../generated/prisma/client";
import { env } from "../../config";

const adapter = new PrismaMariaDb({
  host: env.DATABASE_HOST,
  port: 3306,
  user: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
  database: env.DATABASE_NAME,
  connectionLimit: 5
});

const prisma = new PrismaClient({ adapter });

export async function connectPrisma(): Promise<void> {
  try {
    await prisma.$connect();
    console.log("Prisma: Database connection established.");
  } catch (error) {
    console.error("Prisma: Unable to connect to database:", error);
    process.exit(1);
  }
}

export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect();
}

export { prisma };
