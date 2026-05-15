import Image from "next/image";

const AVATAR_COLOR = "#64748B";

interface ChatAvatarProps {
  name: string;
  image?: string;
  size?: number;
  className?: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ChatAvatar({
  name,
  image,
  size = 32,
  className = "",
}: ChatAvatarProps) {
  const fontSize = size <= 32 ? "text-xs" : "text-sm";

  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-semibold shrink-0 overflow-hidden ${fontSize} ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: AVATAR_COLOR,
      }}
    >
      {image ? (
        <Image
          src={image}
          alt={name}
          width={size}
          height={size}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
