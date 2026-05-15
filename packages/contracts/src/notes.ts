import { z } from "zod";

export const noteParamsSchema = z.object({
  id: z.string(),
});

export const deleteNoteParamsSchema = z.object({
  id: z.string(),
  noteId: z.string(),
});

export const createNoteRequestSchema = z.object({
  content: z.string().min(1, "Note content is required"),
  userId: z.string(),
  mediaIds: z.array(z.string()).optional().default([]),
  mentionedUserIds: z.array(z.string()).optional(),
});

export type CreateNoteRequest = z.infer<typeof createNoteRequestSchema>;
