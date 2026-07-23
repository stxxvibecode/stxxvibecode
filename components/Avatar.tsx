export const AVATAR_COLOR_CLASSES: Record<string, string> = {
  coral: "bg-coral-100 ring-coral-500/40",
  teal: "bg-teal-100 ring-teal-500/40",
  sunshine: "bg-sunshine-100 ring-sunshine-500/40",
  lagoon: "bg-water-200 ring-deep-800/30",
  palm: "bg-palm-100 ring-palm-500/40",
  orchid: "bg-orchid-100 ring-orchid-500/40",
};

export const AVATAR_COLOR_IDS = Object.keys(AVATAR_COLOR_CLASSES);

export const AVATAR_EMOJI_OPTIONS = [
  "🦜", "🐢", "🦀", "🐬", "🦩", "🐙",
  "🌺", "🌴", "🥥", "🗺️", "⛵", "🏄",
];

export function Avatar({
  emoji,
  color,
  size = "md",
}: {
  emoji: string;
  color: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes = {
    sm: "h-8 w-8 text-base",
    md: "h-11 w-11 text-xl",
    lg: "h-14 w-14 text-2xl",
    xl: "h-20 w-20 text-4xl",
  };
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full ring-2 ${sizes[size]} ${
        AVATAR_COLOR_CLASSES[color] ?? AVATAR_COLOR_CLASSES.teal
      }`}
      aria-hidden
    >
      <span>{emoji}</span>
    </div>
  );
}
