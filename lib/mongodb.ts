import { type Collection, type Db, MongoClient } from "mongodb";
import type { TrackingEventRecord } from "@/lib/analytics";

export interface MongoEarlyAccessRecord {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest: string;
  message: string;
  submittedAt: string;
  source: string;
}

declare global {
  var __hingeoutMongoClientPromise: Promise<MongoClient> | undefined;
  var __hingeoutMongoIndexesPromise: Promise<void> | undefined;
}

function getMongoUri(): string {
  return process.env.MONGODB_URI?.trim() || "";
}

function getMongoDbName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || "hingeout";
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}

async function getMongoClient(): Promise<MongoClient | null> {
  const uri = getMongoUri();
  if (!uri) return null;

  if (!globalThis.__hingeoutMongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    globalThis.__hingeoutMongoClientPromise = client.connect().catch((err) => {
      globalThis.__hingeoutMongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis.__hingeoutMongoClientPromise;
}

async function ensureIndexes(db: Db): Promise<void> {
  if (!globalThis.__hingeoutMongoIndexesPromise) {
    globalThis.__hingeoutMongoIndexesPromise = Promise.all([
      db
        .collection("early_access_signups")
        .createIndexes([
          { key: { submittedAt: -1 } },
          { key: { email: 1, submittedAt: -1 } },
        ]),
      db
        .collection("tracking_events")
        .createIndexes([
          { key: { timestamp: -1 } },
          { key: { event: 1, timestamp: -1 } },
          { key: { slug: 1, timestamp: -1 } },
          { key: { visitorId: 1 } },
        ]),
    ])
      .then(() => undefined)
      .catch((err) => {
        globalThis.__hingeoutMongoIndexesPromise = undefined;
        throw err;
      });
  }

  return globalThis.__hingeoutMongoIndexesPromise;
}

export async function getMongoDb(): Promise<Db | null> {
  try {
    const client = await getMongoClient();
    if (!client) return null;
    const db = client.db(getMongoDbName());
    await ensureIndexes(db);
    return db;
  } catch (error) {
    console.error("[mongodb] Failed to get database handle:", error);
    return null;
  }
}

export async function saveEarlyAccessToMongo(
  record: MongoEarlyAccessRecord,
): Promise<boolean> {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const col: Collection<MongoEarlyAccessRecord> = db.collection(
      "early_access_signups",
    );
    await col.insertOne({ ...record });
    return true;
  } catch (error) {
    console.error("[mongodb] Failed to insert early-access signup:", error);
    return false;
  }
}

export async function saveTrackingEventToMongo(
  record: TrackingEventRecord,
): Promise<boolean> {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const col: Collection<TrackingEventRecord> =
      db.collection("tracking_events");
    await col.insertOne({ ...record });
    return true;
  } catch (error) {
    console.error("[mongodb] Failed to insert tracking event:", error);
    return false;
  }
}

export async function getTrackingEventsFromMongo(
  limit = 2500,
): Promise<TrackingEventRecord[] | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const docs = await db
      .collection<TrackingEventRecord>("tracking_events")
      .find({}, { projection: { _id: 0 } })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();

    return docs;
  } catch (error) {
    console.error("[mongodb] Failed to query tracking events:", error);
    return null;
  }
}

export interface EarlyAccessSignupsSummary {
  totalSignups: number;
  recentSignups: MongoEarlyAccessRecord[];
}

export async function getEarlyAccessSignupsFromMongo(
  limit = 50,
): Promise<EarlyAccessSignupsSummary | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<MongoEarlyAccessRecord>("early_access_signups");
    const [totalSignups, recentSignups] = await Promise.all([
      col.countDocuments(),
      col
        .find({}, { projection: { _id: 0 } })
        .sort({ submittedAt: -1 })
        .limit(limit)
        .toArray(),
    ]);

    return {
      totalSignups,
      recentSignups,
    };
  } catch (error) {
    console.error("[mongodb] Failed to query early-access signups:", error);
    return null;
  }
}
