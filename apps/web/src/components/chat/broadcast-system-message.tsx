"use client";

import { useHasPermission } from "@/hooks/use-auth-access";
import { api } from "@/lib/api";
import { BadgeCheck, Download, FileText, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Attachment, LocalMessage } from "stream-chat";
import type { EventComponentProps } from "stream-chat-react";
import { EventComponent, useChannelStateContext } from "stream-chat-react";

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function BroadcastMessageContent({
  message,
}: {
  message: LocalMessage;
}) {
  const isChatAdmin = useHasPermission("chat.broadcast");
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text || "");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [isEditing]);

  const timeString = message.created_at
    ? formatTimestamp(new Date(message.created_at))
    : "";
  const attachments: Attachment[] = message.attachments || [];
  const imageAttachments = attachments.filter(
    (a: Attachment) => a.type === "image",
  );
  const fileAttachments = attachments.filter(
    (a: Attachment) => a.type !== "image",
  );

  async function handleDelete() {
    setIsLoading(true);
    try {
      await api.delete(`/chat/messages/${message.id}`);
    } catch (err) {
      console.error("Failed to delete message:", err);
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  }

  async function handleSaveEdit() {
    if (!editText.trim() || editText === message.text) {
      setIsEditing(false);
      return;
    }
    setIsLoading(true);
    try {
      await api.put(`/chat/messages/${message.id}`, { text: editText });
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to edit message:", err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className="px-4 py-1 relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowDeleteConfirm(false);
      }}
    >
      <div className="max-w-[88%] bg-surface rounded-lg border border-border shadow-sm overflow-hidden relative">
        {isChatAdmin && isHovered && !isEditing && !showDeleteConfirm && (
          <div className="absolute top-2 right-2 flex gap-1 z-10">
            <button
              onClick={() => {
                setEditText(message.text || "");
                setIsEditing(true);
              }}
              className="p-1.5 rounded-md bg-surface/90 border border-border hover:bg-muted transition-colors shadow-sm"
              title="Edit message"
            >
              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-1.5 rounded-md bg-surface/90 border border-border hover:bg-red-500/10 transition-colors shadow-sm"
              title="Delete message"
            >
              <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-600" />
            </button>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-surface/95 z-20 flex flex-col items-center justify-center gap-3 rounded-lg">
            <p className="text-sm font-medium text-foreground">
              Delete this announcement?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 px-3 pt-2.5 pb-1">
          <span className="text-[15px] font-bold text-foreground">Pin</span>
          <BadgeCheck className="h-[18px] w-[18px] text-[#53BDEB] fill-[#53BDEB] stroke-surface" />
        </div>

        {imageAttachments.length > 0 && (
          <div className="mt-1">
            {imageAttachments.map((attachment: Attachment, index: number) => {
              const uri =
                attachment.image_url ||
                attachment.thumb_url ||
                attachment.asset_url;
              if (!uri) return null;
              return (
                <Image
                  key={`img-${index}`}
                  src={uri}
                  alt=""
                  width={600}
                  height={300}
                  className="w-full h-auto max-h-75 object-cover"
                  unoptimized
                />
              );
            })}
          </div>
        )}

        {isEditing ? (
          <div className="px-3 pt-2">
            <textarea
              ref={textareaRef}
              value={editText}
              onChange={(e) => {
                setEditText(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSaveEdit();
                }
                if (e.key === "Escape") {
                  setIsEditing(false);
                }
              }}
              className="w-full text-[15px] text-foreground leading-[21px] border border-blue-300 rounded-md p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-2 py-2">
              <button
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
                className="px-3 py-1 text-xs rounded-md border border-border hover:bg-muted/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isLoading}
                className="px-3 py-1 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ) : (
          message.text && (
            <p className="text-[15px] text-foreground leading-[21px] px-3 pt-2">
              {message.text}
            </p>
          )
        )}

        {fileAttachments.length > 0 && (
          <div className="px-3 pt-2 space-y-1">
            {fileAttachments.map((attachment: Attachment, index: number) => (
              <a
                key={`file-${index}`}
                href={attachment.asset_url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 py-2.5 px-2.5 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                  <FileText className="h-[18px] w-[18px] text-blue-500 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground truncate">
                    {attachment.title || attachment.fallback || "File"}
                  </p>
                  {attachment.file_size ? (
                    <p className="text-[11px] text-muted-foreground">
                      {Math.round(Number(attachment.file_size) / 1024)} KB
                    </p>
                  ) : null}
                </div>
                <Download className="h-[18px] w-[18px] text-muted-foreground/70 shrink-0" />
              </a>
            ))}
          </div>
        )}

        <p className="text-[11px] text-muted-foreground/70 text-right px-3 pb-2 pt-1">
          {timeString}
        </p>
      </div>
    </div>
  );
}

export function BroadcastSystemMessage(props: EventComponentProps) {
  const { channel } = useChannelStateContext();
  const isBroadcast = channel?.type === "broadcast";

  if (isBroadcast && props.message) {
    return <BroadcastMessageContent message={props.message} />;
  }

  return <EventComponent {...props} />;
}
