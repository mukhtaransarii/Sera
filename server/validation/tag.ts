import { z } from 'zod'

const id = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid id")

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Enter a tag name").max(25, "Tag name can be 25 characters at most"),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, "Invalid color")
})

export const deleteChatsSchema = z.object({ chatIds: z.array(id).min(1, "Select a chat") })

export const pinChatsSchema = deleteChatsSchema.extend({ pinned: z.boolean() })

// tagId null = remove the tag
export const moveChatsSchema = deleteChatsSchema.extend({ tagId: id.nullable() })
