import { type Collection, type Db, MongoClient } from "mongodb";
import type { TrackingEventRecord } from "@/lib/analytics";
import type {
  ApplicationStatus,
  StoredUserRecord,
  TrackedJobApplication,
} from "@/lib/auth";
import type {
  NewsletterFieldKey,
  NewsletterRolePreference,
} from "@/lib/newsletter";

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

export interface MongoNewsletterSubscriberRecord {
  email: string;
  fields: NewsletterFieldKey[];
  rolePreference: NewsletterRolePreference;
  sourceJobSlug: string;
  sourceJobTitle: string;
  sourceCompany: string;
  sourceCategory: string;
  status: "active" | "unsubscribed";
  unsubscribeToken: string;
  createdAt: string;
  updatedAt: string;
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
      db
        .collection("newsletter_subscribers")
        .createIndexes([
          { key: { email: 1 }, unique: true },
          { key: { status: 1, fields: 1 } },
          { key: { updatedAt: -1 } },
          { key: { unsubscribeToken: 1 } },
        ]),
      db
        .collection("users")
        .createIndexes([
          { key: { email: 1 }, unique: true },
          { key: { id: 1 }, unique: true },
          { key: { updatedAt: -1 } },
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

export interface UpsertNewsletterInput {
  email: string;
  fields: NewsletterFieldKey[];
  rolePreference: NewsletterRolePreference;
  sourceJobSlug: string;
  sourceJobTitle: string;
  sourceCompany: string;
  sourceCategory: string;
  unsubscribeToken: string;
  nowIso: string;
}

export async function saveNewsletterSubscriberToMongo(
  input: UpsertNewsletterInput,
): Promise<{ saved: boolean; isNew: boolean }> {
  try {
    const db = await getMongoDb();
    if (!db) return { saved: false, isNew: false };

    const col = db.collection<MongoNewsletterSubscriberRecord>(
      "newsletter_subscribers",
    );

    const result = await col.updateOne(
      { email: input.email },
      {
        $addToSet: {
          fields: { $each: input.fields },
        },
        $set: {
          rolePreference: input.rolePreference,
          sourceJobSlug: input.sourceJobSlug,
          sourceJobTitle: input.sourceJobTitle,
          sourceCompany: input.sourceCompany,
          sourceCategory: input.sourceCategory,
          status: "active",
          updatedAt: input.nowIso,
        },
        $setOnInsert: {
          email: input.email,
          unsubscribeToken: input.unsubscribeToken,
          createdAt: input.nowIso,
        },
      },
      { upsert: true },
    );

    return {
      saved: true,
      isNew: result.upsertedCount > 0,
    };
  } catch (error) {
    console.error("[mongodb] Failed to upsert newsletter subscriber:", error);
    return { saved: false, isNew: false };
  }
}

export async function unsubscribeNewsletterByToken(
  token: string,
): Promise<boolean> {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const col = db.collection<MongoNewsletterSubscriberRecord>(
      "newsletter_subscribers",
    );
    const result = await col.updateOne(
      { unsubscribeToken: token },
      {
        $set: {
          status: "unsubscribed",
          updatedAt: new Date().toISOString(),
        },
      },
    );
    return result.matchedCount > 0;
  } catch (error) {
    console.error("[mongodb] Failed to unsubscribe newsletter token:", error);
    return false;
  }
}

export type PublicNewsletterSubscriber = Omit<
  MongoNewsletterSubscriberRecord,
  "unsubscribeToken"
>;

export interface NewsletterSubscribersSummary {
  totalSubscribers: number;
  activeSubscribers: number;
  fieldCounts: Record<NewsletterFieldKey, number>;
  recentSubscribers: PublicNewsletterSubscriber[];
}

export async function getNewsletterSubscribersFromMongo(
  limit = 50,
): Promise<NewsletterSubscribersSummary | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<MongoNewsletterSubscriberRecord>(
      "newsletter_subscribers",
    );

    const [totalSubscribers, activeSubscribers, fieldBuckets, recentSubscribers] =
      await Promise.all([
        col.countDocuments(),
        col.countDocuments({ status: "active" }),
        col
          .aggregate<{ _id: NewsletterFieldKey; count: number }>([
            { $match: { status: "active" } },
            { $unwind: "$fields" },
            { $group: { _id: "$fields", count: { $sum: 1 } } },
          ])
          .toArray(),
        col
          .find({}, { projection: { _id: 0, unsubscribeToken: 0 } })
          .sort({ updatedAt: -1 })
          .limit(limit)
          .toArray(),
      ]);

    const fieldCounts: Record<NewsletterFieldKey, number> = {
      tech: 0,
      finance: 0,
      non_tech: 0,
      product_design: 0,
    };

    for (const bucket of fieldBuckets) {
      if (bucket._id in fieldCounts) {
        fieldCounts[bucket._id] = bucket.count;
      }
    }

    return {
      totalSubscribers,
      activeSubscribers,
      fieldCounts,
      recentSubscribers,
    };
  } catch (error) {
    console.error("[mongodb] Failed to query newsletter subscribers:", error);
    return null;
  }
}

export async function findUserByEmailFromMongo(
  email: string,
): Promise<{ ok: boolean; user: StoredUserRecord | null }> {
  try {
    const db = await getMongoDb();
    if (!db) return { ok: false, user: null };

    const user = await db
      .collection<StoredUserRecord>("users")
      .findOne({ email }, { projection: { _id: 0 } });
    return { ok: true, user: user ?? null };
  } catch (error) {
    console.error("[mongodb] Failed to find user by email:", error);
    return { ok: false, user: null };
  }
}

export async function findUserByIdFromMongo(
  id: string,
): Promise<{ ok: boolean; user: StoredUserRecord | null }> {
  try {
    const db = await getMongoDb();
    if (!db) return { ok: false, user: null };

    const user = await db
      .collection<StoredUserRecord>("users")
      .findOne({ id }, { projection: { _id: 0 } });
    return { ok: true, user: user ?? null };
  } catch (error) {
    console.error("[mongodb] Failed to find user by id:", error);
    return { ok: false, user: null };
  }
}

export async function createUserInMongo(
  record: StoredUserRecord,
): Promise<{ ok: boolean; duplicate?: boolean }> {
  try {
    const db = await getMongoDb();
    if (!db) return { ok: false };

    await db.collection<StoredUserRecord>("users").insertOne({ ...record });
    return { ok: true };
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: number }).code
        : undefined;
    if (code === 11000) {
      return { ok: false, duplicate: true };
    }
    console.error("[mongodb] Failed to create user:", error);
    return { ok: false };
  }
}

export async function mergeSavedSlugsInMongo(
  userId: string,
  slugs: string[],
  nowIso: string,
): Promise<StoredUserRecord | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<StoredUserRecord>("users");
    const existing = await col.findOne(
      { id: userId },
      { projection: { _id: 0 } },
    );
    if (!existing) return null;

    if (slugs.length === 0) return existing;

    const existingMap = new Map(
      existing.savedJobs.map((item) => [item.slug, item]),
    );
    let changed = false;

    for (const slug of slugs) {
      if (!existingMap.has(slug)) {
        existingMap.set(slug, {
          slug,
          status: "saved",
          note: "",
          updatedAt: nowIso,
        });
        changed = true;
      }
    }

    if (!changed) return existing;

    const nextSavedJobs = Array.from(existingMap.values());
    await col.updateOne(
      { id: userId },
      { $set: { savedJobs: nextSavedJobs, updatedAt: nowIso } },
    );

    return {
      ...existing,
      savedJobs: nextSavedJobs,
      updatedAt: nowIso,
    };
  } catch (error) {
    console.error("[mongodb] Failed to merge saved slugs:", error);
    return null;
  }
}

export async function updateUserProfileInMongo(
  userId: string,
  updates: {
    name: string;
    college: string;
    graduationYear: string;
    fields: NewsletterFieldKey[];
    rolePreference: NewsletterRolePreference;
  },
  nowIso: string,
): Promise<StoredUserRecord | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<StoredUserRecord>("users");
    const updated = await col.findOneAndUpdate(
      { id: userId },
      {
        $set: {
          name: updates.name,
          college: updates.college,
          graduationYear: updates.graduationYear,
          fields: updates.fields,
          rolePreference: updates.rolePreference,
          updatedAt: nowIso,
        },
      },
      { returnDocument: "after", projection: { _id: 0 } },
    );

    return updated ?? null;
  } catch (error) {
    console.error("[mongodb] Failed to update user profile:", error);
    return null;
  }
}

export async function upsertUserSavedJobInMongo(
  userId: string,
  slug: string,
  status: ApplicationStatus,
  note: string,
  nowIso: string,
): Promise<TrackedJobApplication[] | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<StoredUserRecord>("users");
    const existing = await col.findOne(
      { id: userId },
      { projection: { _id: 0 } },
    );
    if (!existing) return null;

    const nextEntry: TrackedJobApplication = {
      slug,
      status,
      note,
      updatedAt: nowIso,
    };

    const filtered = existing.savedJobs.filter((item) => item.slug !== slug);
    const nextSavedJobs = [nextEntry, ...filtered];

    await col.updateOne(
      { id: userId },
      { $set: { savedJobs: nextSavedJobs, updatedAt: nowIso } },
    );

    return nextSavedJobs;
  } catch (error) {
    console.error("[mongodb] Failed to upsert user saved job:", error);
    return null;
  }
}

export async function removeUserSavedJobInMongo(
  userId: string,
  slug: string,
  nowIso: string,
): Promise<TrackedJobApplication[] | null> {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const col = db.collection<StoredUserRecord>("users");
    const existing = await col.findOne(
      { id: userId },
      { projection: { _id: 0 } },
    );
    if (!existing) return null;

    const nextSavedJobs = existing.savedJobs.filter(
      (item) => item.slug !== slug,
    );

    await col.updateOne(
      { id: userId },
      { $set: { savedJobs: nextSavedJobs, updatedAt: nowIso } },
    );

    return nextSavedJobs;
  } catch (error) {
    console.error("[mongodb] Failed to remove user saved job:", error);
    return null;
  }
}
