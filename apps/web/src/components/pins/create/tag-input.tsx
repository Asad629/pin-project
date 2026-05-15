"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Bookmark, X } from "lucide-react";
import { KeyboardEvent, useCallback, useEffect, useState } from "react";

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
  pinTitle?: string;
  pinDescription?: string;
}

export function TagInput({
  value,
  onChange,
  placeholder = "Add tags...",
  className,
  pinTitle,
  pinDescription,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [isGeneratingTags, setIsGeneratingTags] = useState(false);
  const [tagsError, setTagsError] = useState<string | null>(null);

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim().replace(/,$/, "");
    if (trimmedTag && !value.includes(trimmedTag)) {
      onChange([...value, trimmedTag]);
    }
    setInputValue("");
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  const handleSuggestedTagClick = (tag: string) => {
    setSuggestedTags(suggestedTags.filter((st) => st !== tag));
    addTag(tag);
  };

  const generateTags = useCallback(async () => {
    if (!pinTitle || pinTitle.trim().length === 0) {
      setIsGeneratingTags(false);
      return;
    }

    try {
      setTagsError(null);
      const response = await api.post<{ data: string[] }>(
        "/pins/tags-suggestions",
        { title: pinTitle, description: pinDescription },
      );
      const suggested = response.data || [];
      setSuggestedTags(suggested.filter((st) => !value.includes(st)));
    } catch (err: unknown) {
      setTagsError(
        err instanceof Error
          ? err.message
          : "Unknown error while generating tags",
      );
    } finally {
      setIsGeneratingTags(false);
    }
  }, [pinTitle, pinDescription, value]);

  useEffect(() => {
    if (!pinTitle || pinTitle.trim().length === 0) {
      setIsGeneratingTags(false);
      setSuggestedTags([]);
      return;
    }

    setIsGeneratingTags(true);
    const handler = setTimeout(() => {
      generateTags();
    }, 2000);

    return () => {
      clearTimeout(handler);
    };
  }, [pinTitle, pinDescription, generateTags]);

  return (
    <div className={cn("space-y-2", className)}>
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (inputValue.trim()) {
            addTag(inputValue);
          }
        }}
        placeholder={placeholder}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1 hover:bg-muted rounded-full"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Error State */}
      {tagsError && (
        <div className="border border-destructive/50 rounded-md bg-destructive/5 p-3">
          <p className="text-sm text-destructive">
            Error generating tags: {tagsError}
          </p>
        </div>
      )}

      {/* AI Suggested Tags */}
      {(isGeneratingTags || suggestedTags.length > 0) && (
        <div className="border border-primary/50 rounded-md bg-primary/5 p-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <Bookmark className="h-3 w-3 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">
              Suggested tags
            </span>
          </div>
          {isGeneratingTags ? (
            <div className="flex items-center gap-2">
              <Spinner className="h-4 w-4 text-primary" />
              <span className="text-xs text-primary">Analyzing...</span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleSuggestedTagClick(tag)}
                  className="px-2.5 py-1 bg-surface border border-primary/50 rounded text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                >
                  + {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
