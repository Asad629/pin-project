import { useEffect } from "react";
import { useMessageComposer, useMessageInputContext } from "stream-chat-expo";
import type { MentionUser } from "../types";

interface MentionAutoFillHandlerProps {
  pendingMention: MentionUser | null;
  pendingQuery: string | null;
  onMentionInserted: (user: MentionUser) => void;
}

interface StreamTextComposer {
  text?: string;
  updateText?: (text: string) => void;
  setText?: (text: string) => void;
  handleChangeText?: (text: string) => void;
  onChange?: (text: string) => void;
  clearSuggestions?: () => void;
  closeSuggestions?: () => void;
  setSuggestions?: (value: undefined) => void;
  insertMention?: (user: { id: string; name: string }) => void;
  addMentionedUser?: (user: {
    id: string;
    name: string;
    image?: string;
  }) => void;
}

const updateComposerText = (
  textComposer: StreamTextComposer,
  nextText: string,
) => {
  if (!textComposer) return;
  if (typeof textComposer.updateText === "function") {
    textComposer.updateText(nextText);
    return;
  }
  if (typeof textComposer.setText === "function") {
    textComposer.setText(nextText);
    return;
  }
  if (typeof textComposer.handleChangeText === "function") {
    textComposer.handleChangeText(nextText);
    return;
  }
  if (typeof textComposer.onChange === "function") {
    textComposer.onChange(nextText);
  }
};

const closeComposerSuggestions = (textComposer: StreamTextComposer) => {
  if (!textComposer) return;
  if (typeof textComposer.clearSuggestions === "function") {
    textComposer.clearSuggestions();
    return;
  }
  if (typeof textComposer.closeSuggestions === "function") {
    textComposer.closeSuggestions();
    return;
  }
  if (typeof textComposer.setSuggestions === "function") {
    textComposer.setSuggestions(undefined);
  }
};

const MentionAutoFillHandler = ({
  pendingMention,
  pendingQuery,
  onMentionInserted,
}: MentionAutoFillHandlerProps) => {
  const messageComposer = useMessageComposer();
  const { inputBoxRef } = useMessageInputContext();

  useEffect(() => {
    if (!pendingMention) return;
    const textComposer =
      messageComposer.textComposer as unknown as StreamTextComposer;
    const mentionName = pendingMention.name || pendingMention.id;
    const mentionToken = `@${mentionName}`;
    const searchToken = pendingQuery ? `@${pendingQuery}` : null;
    const currentText =
      typeof textComposer?.text === "string" ? textComposer.text : "";

    const canInsertMention = typeof textComposer?.insertMention === "function";
    if (canInsertMention) {
      textComposer.insertMention({ id: pendingMention.id, name: mentionName });
    }

    if (typeof textComposer?.addMentionedUser === "function") {
      textComposer.addMentionedUser({
        id: pendingMention.id,
        name: mentionName,
        image: pendingMention.image,
      });
    }

    const composerText =
      typeof textComposer?.text === "string" ? textComposer.text : currentText;
    let nextText = composerText;

    if (!composerText.includes(mentionToken)) {
      if (searchToken && composerText.includes(searchToken)) {
        nextText = composerText.replace(searchToken, mentionToken);
      } else {
        const spacer =
          composerText.length > 0 && !composerText.endsWith(" ") ? " " : "";
        nextText = `${composerText}${spacer}${mentionToken}`;
      }
    }

    if (nextText.length > 0 && !nextText.endsWith(" ")) {
      nextText += " ";
    }

    if (nextText !== composerText) {
      updateComposerText(textComposer, nextText);
    }

    closeComposerSuggestions(textComposer);
    inputBoxRef?.current?.focus?.();
    onMentionInserted(pendingMention);
  }, [
    pendingMention,
    pendingQuery,
    messageComposer,
    inputBoxRef,
    onMentionInserted,
  ]);

  return null;
};

export default MentionAutoFillHandler;
