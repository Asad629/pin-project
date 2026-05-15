"use client";

import { MessageCircle, Paperclip, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaBullhorn } from "react-icons/fa";
import { MessageInput } from "stream-chat-react";

export interface UpdateModeHandle {
  isUpdateMode: boolean;
  reset: () => void;
}

interface CustomMessageInputProps {
  updateModeRef: React.MutableRefObject<UpdateModeHandle | null>;
  overrideSubmitHandler: (params: {
    cid: string;
    localMessage: unknown;
    message: Record<string, unknown>;
    sendOptions: Record<string, unknown>;
  }) => Promise<void> | void;
}

export function CustomMessageInput({
  updateModeRef,
  overrideSubmitHandler,
}: CustomMessageInputProps) {
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (updateModeRef) {
      updateModeRef.current = {
        isUpdateMode,
        reset: () => setIsUpdateMode(false),
      };
    }
  }, [updateModeRef, isUpdateMode]);

  useEffect(() => {
    if (!showMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showMenu]);

  const handleToggleMode = useCallback(() => {
    setIsUpdateMode((prev) => !prev);
    setShowMenu(false);
  }, []);

  const handleDismissUpdateMode = useCallback(() => {
    setIsUpdateMode(false);
  }, []);

  const handleToggleMenu = useCallback(() => {
    setShowMenu((prev) => !prev);
  }, []);

  const handleAttachFile = useCallback(() => {
    setShowMenu(false);
    const fileInput = wrapperRef.current?.querySelector<HTMLInputElement>(
      ".str-chat__file-input",
    );
    if (fileInput) {
      fileInput.click();
    }
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`custom-message-input-wrapper${isUpdateMode ? " update-mode" : ""}`}
    >
      {isUpdateMode && (
        <div className="flex items-center justify-between bg-green-700 px-4 py-2 mx-3 mt-1 mb-0 rounded-lg">
          <div className="flex items-center gap-2">
            <FaBullhorn className="h-4 w-4 text-white" />
            <span className="text-[13px] font-semibold text-white">
              Posting as Update
            </span>
          </div>
          <button
            onClick={handleDismissUpdateMode}
            className="text-white hover:text-white/80 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="relative" ref={menuRef}>
        <button
          onClick={handleToggleMenu}
          className="custom-plus-button absolute left-1.5 bottom-2 z-10 w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-muted"
        >
          <Plus className="h-5 w-5" />
        </button>

        {showMenu && (
          <div className="absolute bottom-full left-1.5 mb-1 bg-surface rounded-2xl shadow-lg border py-1.5 min-w-55 z-50">
            <button
              onClick={handleToggleMode}
              className="flex items-start gap-3 w-full px-4 py-2.5 hover:bg-muted/50 transition-colors text-left"
            >
              <div
                className={`w-[30px] h-[30px] rounded-full flex items-center justify-center mt-0.5 shrink-0 ${
                  isUpdateMode ? "bg-blue-500/10" : "bg-green-500/10"
                }`}
              >
                {isUpdateMode ? (
                  <MessageCircle className="h-[18px] w-[18px] text-blue-600 dark:text-blue-400" />
                ) : (
                  <FaBullhorn className="h-4 w-4 text-green-700 dark:text-green-400" />
                )}
              </div>
              <div className="flex flex-col items-start">
                <span
                  className={`text-sm font-semibold ${
                    isUpdateMode
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-green-700 dark:text-green-400"
                  }`}
                >
                  {isUpdateMode ? "Post Message" : "Post Update"}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5">
                  {isUpdateMode
                    ? "Send a regular message"
                    : "Key info for everyone"}
                </span>
              </div>
            </button>

            <button
              onClick={handleAttachFile}
              className="flex items-start gap-3 w-full px-4 py-2.5 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="w-[30px] h-[30px] rounded-full flex items-center justify-center mt-0.5 shrink-0 bg-muted">
                <Paperclip className="h-[18px] w-[18px] text-muted-foreground" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold text-foreground">
                  Attach File
                </span>
                <span className="text-xs text-muted-foreground mt-0.5">
                  Share a document or image
                </span>
              </div>
            </button>
          </div>
        )}

        <MessageInput focus overrideSubmitHandler={overrideSubmitHandler} />
      </div>
    </div>
  );
}
