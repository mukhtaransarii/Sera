import { z } from "zod";

export const chatSchema = z.object({
  message: z.string().min(1).max(100000),
  history: z.array(
    z.object({
      role: z.string(),
      content: z.string(),
    })
  ),
  model: z.string().default(''),
  systemPrompt: z.string().max(10000).default(''),
  apiKey: z.string().nullable().default('')
});

export const bookmarksSchema = z.object({
  bookmarks: z.array(
    z.object({
      _id: z.string().max(50),
      messageIndex: z.number().int().min(0),
      blockIndex: z.number().int().min(0),
      text: z.string().max(100)
    })
  ).max(200, "Too many bookmarks")
})

export const createNewChatSchema = z.object({
  message: z.string().min(1).max(100000),
  guestId: z.string().optional(),
  model: z.string().optional(),
  apiKey: z.string().nullable().optional()
});
