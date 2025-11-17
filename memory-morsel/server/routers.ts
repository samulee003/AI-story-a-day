import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { logger } from "./_core/logger";
import { errorHandler, AppError } from "./_core/errorHandler";
import {
  getUserStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory,
  getUserTags,
  createTag,
  updateTag,
  deleteTag,
  addTagToStory,
  removeTagFromStory,
  getStoryTags,
  createConversation,
  getConversationById,
  updateConversation,
  getUserConversations,
  deleteConversation,
} from "./db";
import { ConversationMessage, ExtractedContent } from "../drizzle/schema";
import { sanitizeInput, validateStoryId, validateUserId } from "./middleware/security";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Story management routes
  story: router({
    // Get all stories for the current user with advanced filtering
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().int().positive().default(50),
          offset: z.number().int().nonnegative().default(0),
          // Advanced search and filtering
          search: z.string().optional(),
          mood: z.string().optional(),
          tagId: z.number().int().positive().optional(),
          dateFrom: z.string().datetime().optional(),
          dateTo: z.string().datetime().optional(),
          visibility: z.enum(["private", "public", "shared"]).optional(),
          isRecommended: z.boolean().optional(),
          minAiScore: z.number().int().min(0).max(100).optional(),
          sortBy: z.enum(["createdAt", "updatedAt", "aiScore"]).default("createdAt"),
          sortOrder: z.enum(["asc", "desc"]).default("desc"),
          includeTags: z.boolean().default(false),
        })
      )
      .query(async ({ ctx, input }) => {
        // Deconstruct input parameters
        const {
          limit,
          offset,
          search,
          mood,
          tagId,
          dateFrom,
          dateTo,
          visibility,
          isRecommended,
          minAiScore,
          sortBy,
          sortOrder,
          includeTags,
        } = input;

        // Use the filtering function from db.ts
        return await getUserStories(ctx.user.id, {
          limit,
          offset,
          search,
          mood,
          tagId,
          dateFrom,
          dateTo,
          visibility,
          isRecommended,
          minAiScore,
          sortBy,
          sortOrder,
          includeTags,
        });
      }),

    // Get a single story by ID
    get: protectedProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const storyId = validateStoryId(input.id);
        logger.info("Fetching story", { storyId, userId: ctx.user.id });
        const story = await getStoryById(storyId, ctx.user.id);
        errorHandler.validateExists(story, "Story");
        return story;
      }),

    // Create a new story
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(255).transform(sanitizeInput),
          content: z.string().min(1),
          description: z.string().max(500).optional().transform(val => val ? sanitizeInput(val) : val),
          mood: z.string().max(50).optional().transform(val => val ? sanitizeInput(val) : val),
          visibility: z.enum(["private", "public", "shared"]).default("private"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const userId = validateUserId(ctx.user.id);
        const result = await createStory({
          userId: userId,
          title: input.title,
          content: input.content,
          description: input.description,
          mood: input.mood,
          visibility: input.visibility,
        });
        return result;
      }),

    // Update an existing story
    update: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          title: z.string().min(1).max(255).optional(),
          content: z.string().min(1).optional(),
          description: z.string().max(500).optional(),
          mood: z.string().max(50).optional(),
          visibility: z.enum(["private", "public", "shared"]).optional(),
          aiScore: z.number().int().min(0).max(100).optional(),
          isRecommended: z.number().int().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        return await updateStory(id, ctx.user.id, updates);
      }),

    // Delete a story
    delete: protectedProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        return await deleteStory(input.id, ctx.user.id);
      }),

    // Add a tag to a story
    addTag: protectedProcedure
      .input(
        z.object({
          storyId: z.number().int().positive(),
          tagId: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify story ownership
        const story = await getStoryById(input.storyId, ctx.user.id);
        if (!story) {
          throw new Error("Story not found or access denied");
        }
        return await addTagToStory(input.storyId, input.tagId);
      }),

    // Remove a tag from a story
    removeTag: protectedProcedure
      .input(
        z.object({
          storyId: z.number().int().positive(),
          tagId: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify story ownership
        const story = await getStoryById(input.storyId, ctx.user.id);
        if (!story) {
          throw new Error("Story not found or access denied");
        }
        return await removeTagFromStory(input.storyId, input.tagId);
      }),

    // Get tags for a specific story
    getTags: protectedProcedure
      .input(z.object({ storyId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        // Verify story ownership
        const story = await getStoryById(input.storyId, ctx.user.id);
        if (!story) {
          throw new Error("Story not found or access denied");
        }
        return await getStoryTags(input.storyId);
      }),
  }),

  // Tag management routes
  tag: router({
    // Get all tags for the current user
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserTags(ctx.user.id);
    }),

    // Create a new tag
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          color: z.string().regex(/^#[0-9a-f]{6}$/i).default("#3b82f6"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await createTag({
          userId: ctx.user.id,
          name: input.name,
          color: input.color,
        });
      }),

    // Update a tag
    update: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          name: z.string().min(1).max(100).optional(),
          color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        return await updateTag(id, ctx.user.id, updates);
      }),

    // Delete a tag
    delete: protectedProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        return await deleteTag(input.id, ctx.user.id);
      }),
  }),

  // AI Conversation routes
  ai: router({
    // Start a new conversation
    startConversation: protectedProcedure
      .mutation(async ({ ctx }) => {
        const conversationHistory: ConversationMessage[] = [
          {
            role: "assistant",
            content: "嗨！我是你的故事記錄助手 ✨\n\n今天發生了什麼有趣或特別的事嗎？\n\n不用著急整理，就像跟朋友聊天一樣，告訴我你今天的經歷吧！",
            timestamp: new Date().toISOString(),
          },
        ];

        const result = await createConversation({
          userId: ctx.user.id,
          conversationHistory: JSON.stringify(conversationHistory),
          status: "active",
        });

        return {
          conversationId: (result as any)?.insertId || 1,
          initialMessage: conversationHistory[0].content,
        };
      }),

    // Send a message in the conversation
    sendMessage: protectedProcedure
      .input(
        z.object({
          conversationId: z.number().int().positive(),
          message: z.string().min(1).max(5000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const conversation = await getConversationById(input.conversationId, ctx.user.id);
        if (!conversation) {
          throw new Error("Conversation not found or access denied");
        }

        const history: ConversationMessage[] = JSON.parse(conversation.conversationHistory);

        // Add user message
        history.push({
          role: "user",
          content: input.message,
          timestamp: new Date().toISOString(),
        });

        // Generate AI response
        const systemPrompt = `你是一位溫暖、富有同理心的故事記錄助手。你的目標是幫助用戶以自然的對話方式記錄生活中的美好時刻。

你的角色特點：
- 溫暖親切，像一位親密的朋友
- 善於傾聽和提問
- 能夠從日常瑣事中發現生活的美好
- 幫助用戶挖掘故事背後的情感和意義

對話策略：
1. 開場時，用溫暖的語氣邀請用戶分享
2. 根據用戶的回應，提出 2-3 個後續問題
3. 每次回應保持簡短（2-3 句話），避免過長
4. 在適當時機提出深層次的問題，挖掘情感層面
5. 當收集到足夠信息後，主動提出總結

提問原則：
- 開放式問題優先（而不是是/否問題）
- 關注情感和體驗，而不是事實細節
- 避免過於個人或敏感的問題
- 根據用戶的回應靈活調整方向

用戶語言：繁體中文`;

        const messages = history.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        }));

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ] as Array<{ role: "system" | "user" | "assistant"; content: string }>,
        });

        const aiContentRaw = response.choices?.[0]?.message?.content;
        const aiContent = (typeof aiContentRaw === "string" ? aiContentRaw : "抱歉，我暫時無法回應。") as string;

        // Add AI response to history
        history.push({
          role: "assistant",
          content: aiContent,
          timestamp: new Date().toISOString(),
        });

        // Update conversation
        await updateConversation(input.conversationId, ctx.user.id, {
          conversationHistory: JSON.stringify(history),
        });

        return {
          message: aiContent,
          messageCount: history.length,
        };
      }),

    // Extract content from conversation
    extractContent: protectedProcedure
      .input(z.object({ conversationId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        const conversation = await getConversationById(input.conversationId, ctx.user.id);
        if (!conversation) {
          throw new Error("Conversation not found or access denied");
        }

        const history: ConversationMessage[] = JSON.parse(conversation.conversationHistory);
        const conversationText = history.map((msg) => `${msg.role === "user" ? "用戶" : "助手"}: ${msg.content}`).join("\n\n");

        const extractPrompt = `根據以下對話記錄，提取故事的精華內容並分析情感維度。

對話記錄：
${conversationText}

請以 JSON 格式返回以下信息：
{
  "title": "簡潔有力的故事標題（5-10字）",
  "content": "完整的故事內容（200-500字，保留對話中的精華部分）",
  "mood": "主要情感（開心/感動/思考/溫暖/感悟等）",
  "tags": ["標籤1", "標籤2", "標籤3"],
  "highlights": ["最觸動人心的句子1", "最觸動人心的句子2"],
  "summary": "一句話總結（20-30字）",
  "emotionalDimensions": {
    "valence": 0.8,
    "arousal": 0.6,
    "dominance": 0.7,
    "label": "自信的成就感"
  }
}

情感維度說明：
- valence（價值性）：-1（負向）到 +1（正向）
- arousal（喚醒度）：-1（低激活）到 +1（高激活）
- dominance（支配感）：-1（被動）到 +1（掌控）
- label：自然語言的情感描述

要求：
- 保留用戶的原始表達風格
- 突出故事的情感核心
- 標籤應該是具體的、有意義的
- 摘錄應該是對話中的原文或改寫
- 情感維度應基於對話內容的深入分析
- 只返回 JSON，不要有其他文字`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "你是一位專業的內容編輯，擅長從對話中提取精華內容。" },
            { role: "user", content: extractPrompt },
          ] as Array<{ role: "system" | "user" | "assistant"; content: string }>,
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "extracted_content",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                  mood: { type: "string" },
                  tags: { type: "array", items: { type: "string" } },
                  highlights: { type: "array", items: { type: "string" } },
                  summary: { type: "string" },
                },
                required: ["title", "content", "mood", "tags", "highlights", "summary"],
                additionalProperties: false,
              },
            },
          },
        });

        const extractedTextRaw = response.choices?.[0]?.message?.content;
        const extractedText = typeof extractedTextRaw === "string" ? extractedTextRaw : null;
        if (!extractedText) {
          throw new Error("Failed to extract content");
        }

        const extractedContent: ExtractedContent = JSON.parse(extractedText);

        // Update conversation with extracted content
        await updateConversation(input.conversationId, ctx.user.id, {
          extractedContent: JSON.stringify(extractedContent),
        });

        return extractedContent;
      }),

    // Get conversation history
    getConversation: protectedProcedure
      .input(z.object({ conversationId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const conversation = await getConversationById(input.conversationId, ctx.user.id);
        if (!conversation) {
          throw new Error("Conversation not found or access denied");
        }

        return {
          id: conversation.id,
          conversationHistory: JSON.parse(conversation.conversationHistory),
          extractedContent: conversation.extractedContent ? JSON.parse(conversation.extractedContent) : null,
          status: conversation.status,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
        };
      }),

    // List user conversations
    listConversations: protectedProcedure
      .input(
        z.object({
          limit: z.number().int().positive().default(10),
          offset: z.number().int().nonnegative().default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        return await getUserConversations(ctx.user.id, input.limit, input.offset);
      }),

    // Delete conversation
    deleteConversation: protectedProcedure
      .input(z.object({ conversationId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        return await deleteConversation(input.conversationId, ctx.user.id);
      }),

    // Save conversation as story
    saveAsStory: protectedProcedure
      .input(
        z.object({
          conversationId: z.number().int().positive(),
          extractedContent: z.object({
            title: z.string(),
            content: z.string(),
            mood: z.string(),
            tags: z.array(z.string()),
            highlights: z.array(z.string()),
            summary: z.string(),
            emotionalDimensions: z.object({
              valence: z.number().min(-1).max(1),
              arousal: z.number().min(-1).max(1),
              dominance: z.number().min(-1).max(1),
              label: z.string().optional(),
            }).optional(),
          }),
          visibility: z.enum(["private", "public", "shared"]).default("private"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Create the story with emotional dimensions
        const storyResult = await createStory({
          userId: ctx.user.id,
          title: input.extractedContent.title,
          content: input.extractedContent.content,
          description: input.extractedContent.summary,
          mood: input.extractedContent.mood,
          valence: (input.extractedContent.emotionalDimensions?.valence ?? 0).toString(),
          arousal: (input.extractedContent.emotionalDimensions?.arousal ?? 0).toString(),
          dominance: (input.extractedContent.emotionalDimensions?.dominance ?? 0).toString(),
          emotionalLabel: input.extractedContent.emotionalDimensions?.label,
          visibility: input.visibility,
        });

        const storyId = (storyResult as any)?.insertId;
        if (!storyId) {
          logger.error("Failed to create story - no insertId returned", new Error("Missing insertId"), { storyResult });
          throw new AppError(
            "INTERNAL_ERROR",
            "Failed to create story",
            500,
            { storyResult }
          );
        }

        // Update conversation with story ID and mark as completed
        await updateConversation(input.conversationId, ctx.user.id, {
          storyId: storyId as number,
          status: "completed",
        });

        // Create tags if they don't exist
        for (const tagName of input.extractedContent.tags) {
          const existingTag = (await getUserTags(ctx.user.id)).find((t) => t.name === tagName);
          if (existingTag) {
            await addTagToStory(storyId as number, existingTag.id);
          } else {
            const newTagResult = await createTag({
              userId: ctx.user.id,
              name: tagName,
              color: "#3b82f6",
            });
            if ((newTagResult as any)?.insertId) {
              await addTagToStory(storyId as number, (newTagResult as any).insertId as number);
            }
          }
        }

        return {
          storyId,
          success: true,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
