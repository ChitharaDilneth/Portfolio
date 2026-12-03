import mongoose, { Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

const DEFAULT_DB_NAME = "portfolio";

export function normalizeMongoUri(raw?: string): string | undefined {
  if (!raw) return undefined;
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed || undefined;
}

export function isDatabaseConfigured(): boolean {
  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) return false;
  if (
    uri.includes("<username>") ||
    uri.includes("<password>") ||
    uri.includes("<cluster>")
  ) {
    return false;
  }
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

function sanitizeDbError(error: unknown): string {
  const raw =
    error instanceof Error ? error.message : "Unable to connect to MongoDB Atlas.";
  return raw.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, "mongodb$1://***:***@");
}

function extractDbName(uri: string): string | undefined {
  try {
    const withoutQuery = uri.split("?")[0] || "";
    const afterHost = withoutQuery.replace(/^mongodb(\+srv)?:\/\/[^/]+/i, "");
    const name = afterHost.replace(/^\//, "").trim();
    return name || DEFAULT_DB_NAME;
  } catch {
    return DEFAULT_DB_NAME;
  }
}

export async function dbConnect(): Promise<Mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (mongoose.connection.readyState !== 1) {
    cached.conn = null;
    if (mongoose.connection.readyState !== 2) {
      cached.promise = null;
    }
  }

  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is missing. Set MONGODB_URI in .env.local (local) or Vercel Project Settings -> Environment Variables (production)."
    );
  }
  if (!isDatabaseConfigured()) {
    throw new Error(
      "MONGODB_URI is invalid. Ensure MONGODB_URI starts with mongodb:// or mongodb+srv:// and contains no placeholder values."
    );
  }

  if (!cached.promise) {
    const dbName = extractDbName(uri);
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        bufferCommands: false,
        maxPoolSize: 10,
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.conn = null;
    cached.promise = null;
    throw new Error(sanitizeDbError(error));
  }

  return cached.conn;
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}
