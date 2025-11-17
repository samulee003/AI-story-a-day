import { eq, and, desc, or, gte, lte, asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { InsertUser, users, stories, InsertStory, Story, tags, InsertTag, Tag, storyTags, InsertStoryTag, aiConversations, InsertAIConversation, AIConversation, ConversationMessage, ExtractedContent } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: mysql.Pool | null = null;

/**
 * Create a MySQL connection pool with proper configuration
 */
function createPool(): mysql.Pool | null {
  if (!process.env.DATABASE_URL) {
    console.warn("[Database] DATABASE_URL not set, database operations will be disabled");
    return null;
  }

  try {
    // Parse DATABASE_URL to extract connection parameters
    const url = new URL(process.env.DATABASE_URL);

    // Create pool with production-ready settings
    const pool = mysql.createPool({
      host: url.hostname,
      port: parseInt(url.port) || 3306,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1), // Remove leading slash

      // Connection pool settings
      connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
      queueLimit: 0, // Unlimited queue

      // Connection quality settings
      waitForConnections: true,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,

      // Timeouts
      connectTimeout: 60000,
      acquireTimeout: 60000,
      timeout: 60000,

      // Retry settings
      reconnectOnError: (err) => {
        console.error("[Database] Connection error, attempting reconnect:", err.message);
        return true;
      },
    });

    console.log("[Database] Connection pool created successfully");
    return pool;
  } catch (error) {
    console.error("[Database] Failed to create connection pool:", error);
    return null;
  }
}

/**
 * Initialize and return the database connection
 * Uses connection pooling for better performance and reliability
 */
export async function getDb() {
  // Return cached instance if available
  if (_db) {
    return _db;
  }

  // Create connection pool if not exists
  if (!_pool) {
    _pool = createPool();
  }

  if (!_pool) {
    console.warn("[Database] Connection pool is not available");
    return null;
  }

  try {
    // Test the connection
    const connection = await _pool.getConnection();
    await connection.ping();
    connection.release();

    // Initialize drizzle with the pool
    _db = drizzle(_pool);
    console.log("[Database] Drizzle ORM initialized successfully");

    return _db;
  } catch (error) {
    console.error("[Database] Connection test failed:", error);
    _pool = null;
    _db = null;
    return null;
  }
}

/**
 * Health check function to verify database connectivity
 */
export async function checkDbHealth(): Promise<boolean> {
  if (!_pool) {
    return false;
  }

  try {
    const connection = await _pool.getConnection();
    await connection.ping();
    connection.release();
    return true;
  } catch (error) {
    console.error("[Database] Health check failed:", error);
    return false;
  }
}

/**
 * Graceful shutdown function to close database connections
 */
export async function closeDbConnection(): Promise<void> {
  if (_pool) {
    try {
      await _pool.end();
      console.log("[Database] Connection pool closed successfully");
    } catch (error) {
      console.error("[Database] Error closing connection pool:", error);
    } finally {
      _pool = null;
      _db = null;
    }
  }
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Story-related queries

interface GetUserStoriesFilters {
  limit?: number;
  offset?: number;
  search?: string;
  mood?: string;
  tagId?: number;
  dateFrom?: string;
  dateTo?: string;
  visibility?: "private" | "public" | "shared";
  isRecommended?: boolean;
  minAiScore?: number;
  sortBy?: "createdAt" | "updatedAt" | "aiScore";
  sortOrder?: "asc" | "desc";
  includeTags?: boolean;
}

export async function getUserStories(
  userId: number,
  filters: GetUserStoriesFilters = {}
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get stories: database not available");
    return [];
  }

  const {
    limit = 50,
    offset = 0,
    search,
    mood,
    tagId,
    dateFrom,
    dateTo,
    visibility,
    isRecommended,
    minAiScore,
    sortBy = "createdAt",
    sortOrder = "desc",
    includeTags = false,
  } = filters;

  try {
    // Build the base query
    let query = db
      .select()
      .from(stories)
      .where(eq(stories.userId, userId));

    // Apply search filter (using parameterized queries to prevent SQL injection)
    if (search) {
      const searchParam = `%${search}%`;
      query.where((table) =>
        or(
          sql`${table.title} LIKE ${searchParam}`,
          sql`${table.content} LIKE ${searchParam}`,
          sql`${table.description} LIKE ${searchParam}`
        )
      );
    }

    // Apply mood filter
    if (mood) {
      query.where(eq(stories.mood, mood));
    }

    // Apply visibility filter
    if (visibility) {
      query.where(eq(stories.visibility, visibility));
    }

    // Apply AI score filter
    if (minAiScore !== undefined) {
      query.where(gte(stories.aiScore, minAiScore));
    }

    // Apply isRecommended filter
    if (isRecommended !== undefined) {
      query.where(eq(stories.isRecommended, isRecommended ? 1 : 0));
    }

    // Apply date range filters
    if (dateFrom) {
      query.where(gte(stories.createdAt, new Date(dateFrom)));
    }
    if (dateTo) {
      query.where(lte(stories.createdAt, new Date(dateTo)));
    }

    // Apply sorting
    if (sortBy === "createdAt") {
      query.orderBy(sortOrder === "desc" ? desc(stories.createdAt) : asc(stories.createdAt));
    } else if (sortBy === "updatedAt") {
      query.orderBy(sortOrder === "desc" ? desc(stories.updatedAt) : asc(stories.updatedAt));
    } else if (sortBy === "aiScore") {
      query.orderBy(sortOrder === "desc" ? desc(stories.aiScore) : asc(stories.aiScore));
    }

    // Apply pagination
    query.limit(limit).offset(offset);

    // If tag filter is applied, we need to join with storyTags and tags tables
    if (tagId) {
      // For tag filtering, we need a different approach with joins
      const taggedStoriesQuery = db
        .select({
          id: stories.id,
          userId: stories.userId,
          title: stories.title,
          content: stories.content,
          description: stories.description,
          aiScore: stories.aiScore,
          isRecommended: stories.isRecommended,
          mood: stories.mood,
          valence: stories.valence,
          arousal: stories.arousal,
          dominance: stories.dominance,
          emotionalLabel: stories.emotionalLabel,
          visibility: stories.visibility,
          createdAt: stories.createdAt,
          updatedAt: stories.updatedAt,
        })
        .from(stories)
        .innerJoin(storyTags, eq(stories.id, storyTags.storyId))
        .innerJoin(tags, eq(storyTags.tagId, tags.id))
        .where(and(eq(stories.userId, userId), eq(tags.id, tagId)));

      // Apply other filters to the tagged stories query
      if (search) {
        const searchParam = `%${search}%`;
        taggedStoriesQuery.where((table) =>
          or(
            sql`${table.title} LIKE ${searchParam}`,
            sql`${table.content} LIKE ${searchParam}`,
            sql`${table.description} LIKE ${searchParam}`
          )
        );
      }
      if (mood) {
        taggedStoriesQuery.where(eq(stories.mood, mood));
      }
      if (visibility) {
        taggedStoriesQuery.where(eq(stories.visibility, visibility));
      }
      if (minAiScore !== undefined) {
        taggedStoriesQuery.where(gte(stories.aiScore, minAiScore));
      }
      if (isRecommended !== undefined) {
        taggedStoriesQuery.where(eq(stories.isRecommended, isRecommended ? 1 : 0));
      }
      if (dateFrom) {
        taggedStoriesQuery.where(gte(stories.createdAt, new Date(dateFrom)));
      }
      if (dateTo) {
        taggedStoriesQuery.where(lte(stories.createdAt, new Date(dateTo)));
      }

      // Apply sorting
      if (sortBy === "createdAt") {
        taggedStoriesQuery.orderBy(sortOrder === "desc" ? desc(stories.createdAt) : asc(stories.createdAt));
      } else if (sortBy === "updatedAt") {
        taggedStoriesQuery.orderBy(sortOrder === "desc" ? desc(stories.updatedAt) : asc(stories.updatedAt));
      } else if (sortBy === "aiScore") {
        taggedStoriesQuery.orderBy(sortOrder === "desc" ? desc(stories.aiScore) : asc(stories.aiScore));
      }

      taggedStoriesQuery.limit(limit).offset(offset);

      return await taggedStoriesQuery;
    }

    const result = await query;

    // Optimization: Load all tags at once to avoid N+1 queries
    if (filters.includeTags && result.length > 0) {
      const storyIds = result.map((story: any) => story.id);

      const tagsResult = await db
        .select({
          storyId: storyTags.storyId,
          tag: tags,
        })
        .from(storyTags)
        .innerJoin(tags, eq(storyTags.tagId, tags.id))
        .where(sql`${storyTags.storyId} IN (${sql.join(storyIds, sql`, `)})`);

      const tagsByStoryId = tagsResult.reduce((acc: Record<number, any[]>, row: any) => {
        if (!acc[row.storyId]) {
          acc[row.storyId] = [];
        }
        acc[row.storyId]!.push(row.tag);
        return acc;
      }, {});

      return result.map((story: any) => ({
        ...story,
        tags: tagsByStoryId[story.id] || [],
      }));
    }

    return result;
  } catch (error) {
    console.error("[Database] Failed to get filtered user stories:", error);
    throw error;
  }
}

export async function getStoryById(storyId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get story: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(stories)
      .where(and(eq(stories.id, storyId), eq(stories.userId, userId)))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get story:", error);
    throw error;
  }
}

export async function createStory(story: InsertStory) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create story: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(stories).values(story);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create story:", error);
    throw error;
  }
}

export async function updateStory(storyId: number, userId: number, updates: Partial<Story>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update story: database not available");
    return undefined;
  }

  try {
    const result = await db
      .update(stories)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(stories.id, storyId), eq(stories.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to update story:", error);
    throw error;
  }
}

export async function deleteStory(storyId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete story: database not available");
    return undefined;
  }

  try {
    const result = await db
      .delete(stories)
      .where(and(eq(stories.id, storyId), eq(stories.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to delete story:", error);
    throw error;
  }
}

// Tag-related queries

export async function getUserTags(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get tags: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(tags)
      .where(eq(tags.userId, userId))
      .orderBy(desc(tags.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get user tags:", error);
    throw error;
  }
}

export async function createTag(tag: InsertTag) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create tag: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(tags).values(tag);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create tag:", error);
    throw error;
  }
}

export async function updateTag(tagId: number, userId: number, updates: Partial<Tag>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update tag: database not available");
    return undefined;
  }

  try {
    const result = await db
      .update(tags)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(tags.id, tagId), eq(tags.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to update tag:", error);
    throw error;
  }
}

export async function deleteTag(tagId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete tag: database not available");
    return undefined;
  }

  try {
    const result = await db
      .delete(tags)
      .where(and(eq(tags.id, tagId), eq(tags.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to delete tag:", error);
    throw error;
  }
}

// Story-Tag relationship queries

export async function addTagToStory(storyId: number, tagId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot add tag to story: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(storyTags).values({ storyId, tagId });
    return result;
  } catch (error) {
    console.error("[Database] Failed to add tag to story:", error);
    throw error;
  }
}

export async function removeTagFromStory(storyId: number, tagId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot remove tag from story: database not available");
    return undefined;
  }

  try {
    const result = await db
      .delete(storyTags)
      .where(and(eq(storyTags.storyId, storyId), eq(storyTags.tagId, tagId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to remove tag from story:", error);
    throw error;
  }
}

export async function getStoryTags(storyId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get story tags: database not available");
    return [];
  }

  try {
    return await db
      .select({
        tag: tags,
      })
      .from(storyTags)
      .innerJoin(tags, eq(storyTags.tagId, tags.id))
      .where(eq(storyTags.storyId, storyId));
  } catch (error) {
    console.error("[Database] Failed to get story tags:", error);
    throw error;
  }
}

// AI Conversation-related queries

export async function createConversation(conversation: InsertAIConversation) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create conversation: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(aiConversations).values(conversation);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create conversation:", error);
    throw error;
  }
}

export async function getConversationById(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversation: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(aiConversations)
      .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get conversation:", error);
    throw error;
  }
}

export async function updateConversation(conversationId: number, userId: number, updates: Partial<AIConversation>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update conversation: database not available");
    return undefined;
  }

  try {
    const result = await db
      .update(aiConversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to update conversation:", error);
    throw error;
  }
}

export async function getUserConversations(userId: number, limit: number = 10, offset: number = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversations: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.userId, userId))
      .orderBy(desc(aiConversations.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get user conversations:", error);
    throw error;
  }
}

export async function deleteConversation(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete conversation: database not available");
    return undefined;
  }

  try {
    const result = await db
      .delete(aiConversations)
      .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));

    return result;
  } catch (error) {
    console.error("[Database] Failed to delete conversation:", error);
    throw error;
  }
}
