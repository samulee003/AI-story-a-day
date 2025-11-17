import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Stories table - stores user's daily story records
 * Each story represents a memorable moment or experience
 */
export const stories = mysqlTable("stories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  description: varchar("description", { length: 500 }),
  /** AI-generated score based on HFL (Homework for Life) standard (0-100) */
  aiScore: int("aiScore").default(0),
  /** Whether this story is recommended by AI */
  isRecommended: int("isRecommended").default(0),
  /** Story mood/emotion tag (legacy) */
  mood: varchar("mood", { length: 50 }),
  /** Affective Neuroscience: Valence dimension (-1 to +1) */
  valence: decimal("valence", { precision: 3, scale: 2 }).default("0"),
  /** Affective Neuroscience: Arousal dimension (-1 to +1) */
  arousal: decimal("arousal", { precision: 3, scale: 2 }).default("0"),
  /** Affective Neuroscience: Dominance dimension (-1 to +1) */
  dominance: decimal("dominance", { precision: 3, scale: 2 }).default("0"),
  /** Natural language emotional label */
  emotionalLabel: varchar("emotionalLabel", { length: 100 }),
  /** Story visibility: private, public, shared */
  visibility: mysqlEnum("visibility", ["private", "public", "shared"]).default("private"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Story = typeof stories.$inferSelect;
export type InsertStory = typeof stories.$inferInsert;

/**
 * Tags table - for categorizing and organizing stories
 */
export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  color: varchar("color", { length: 7 }).default("#3b82f6"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tag = typeof tags.$inferSelect;
export type InsertTag = typeof tags.$inferInsert;

/**
 * Story-Tag junction table - many-to-many relationship
 */
export const storyTags = mysqlTable("storyTags", {
  storyId: int("storyId").notNull().references(() => stories.id, { onDelete: "cascade" }),
  tagId: int("tagId").notNull().references(() => tags.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StoryTag = typeof storyTags.$inferSelect;
export type InsertStoryTag = typeof storyTags.$inferInsert;

/**
 * AI Conversations table - stores conversation history for AI-assisted story recording
 */
export const aiConversations = mysqlTable("aiConversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  storyId: int("storyId").references(() => stories.id, { onDelete: "set null" }),
  conversationHistory: text("conversationHistory").notNull(),
  extractedContent: text("extractedContent"),
  status: mysqlEnum("status", ["active", "completed", "archived"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AIConversation = typeof aiConversations.$inferSelect;
export type InsertAIConversation = typeof aiConversations.$inferInsert;

/**
 * Conversation Message type for type safety
 */
export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

/**
 * Extracted Content type for AI-generated story content
 */
export interface ExtractedContent {
  title: string;
  content: string;
  mood: string;
  tags: string[];
  highlights: string[];
  summary: string;
}
