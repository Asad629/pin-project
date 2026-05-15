interface RichTextProps {
  content: string;
  className?: string;
}

const MENTION_REGEX = /\{@\}\[([^\]]+)\]\([^)]+\)/g;

export function RichText({ content, className }: RichTextProps) {
  const parts = content.split(MENTION_REGEX);

  return (
    <span className={className}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <span
            key={index}
            className="text-blue-600 font-medium bg-blue-500/10 px-1 rounded"
          >
            @{part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}
