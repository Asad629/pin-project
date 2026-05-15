"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useEntityNotes } from "@/hooks/use-entity-notes";
import { useAuthStore } from "@/lib/stores";
import { getFullName, shortTimeAgo } from "@/lib/utils";
import type { Note } from "@pin/contracts/entities";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

function NoteCard({
  note,
  currentUserId,
  onDelete,
}: {
  note: Note;
  currentUserId?: string;
  onDelete: (noteId: string) => void;
}) {
  const isOwn = currentUserId === note.userId;

  return (
    <div className="bg-surface rounded-xl p-4 group">
      <div className="flex items-start gap-3">
        <UserAvatar user={note.user} size={36} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {getFullName(note.user)}
            </span>
            {isOwn && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                You
              </span>
            )}
            <span className="text-xs text-muted-foreground ml-auto shrink-0">
              {shortTimeAgo(note.createdAt)}
            </span>
          </div>
          <p className="text-sm text-foreground mt-1.5 whitespace-pre-wrap wrap-break-word">
            {note.content}
          </p>
          {note.media && note.media.length > 0 && (
            <div className="flex gap-2 mt-3">
              {note.media.map((m) => (
                <a
                  key={m.id ?? m.url}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg overflow-hidden border border-border hover:opacity-80 transition-opacity"
                >
                  <Image
                    src={m.url}
                    alt={m.fileName ?? "attachment"}
                    width={80}
                    height={80}
                    className="w-20 h-20 object-cover"
                    unoptimized
                  />
                </a>
              ))}
            </div>
          )}
        </div>
        {isOwn && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-600"
            onClick={() => onDelete(note.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

interface EntityNotesTabProps {
  entityType: "equipment" | "inventory" | "locations";
  entityId: string;
  emptyMessage?: string;
}

export function EntityNotesTab({
  entityType,
  entityId,
  emptyMessage,
}: EntityNotesTabProps) {
  const currentUser = useAuthStore((state) => state.user);
  const { notes, isLoading, createNote, isCreatingNote, deleteNote } =
    useEntityNotes(entityType, entityId);
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSubmit = content.trim().length > 0 && !isCreatingNote;

  const handleSubmit = async () => {
    if (!canSubmit || !currentUser) return;

    try {
      await createNote({
        userId: currentUser.id,
        content: content.trim(),
      });
      setContent("");
      textareaRef.current?.blur();
    } catch {
      toast.error("Failed to create note");
    }
  };

  const handleDelete = async (noteId: string) => {
    try {
      await deleteNote(noteId);
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const defaultEmpty = `No notes yet. Add a note to share details about this ${entityType === "locations" ? "location" : entityType} with your team.`;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 pt-8">
        <div className="max-w-2xl mx-auto space-y-3 pb-8">
          {notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-sm">{emptyMessage || defaultEmpty}</p>
            </div>
          ) : (
            notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                currentUserId={currentUser?.id}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>

      <div className="border-t bg-surface p-4">
        <div className="max-w-2xl mx-auto flex items-end gap-3">
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a note..."
            className="min-h-10 max-h-30 resize-none py-2"
            rows={1}
          />
          <Button
            size="icon"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="h-10 w-10 shrink-0"
          >
            {isCreatingNote ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
