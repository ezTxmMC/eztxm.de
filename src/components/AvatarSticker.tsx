/** The Minecraft avatar as a die-cut sticker. Pass sizing and rotation through className. */
export function AvatarSticker({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`overflow-hidden rounded-full border-[6px] border-white bg-accent shadow-[0_18px_40px_-14px_rgb(0_0_0/0.55)] md:border-[8px] ${className}`}
    >
      <img
        src="/img/avatar.webp"
        alt=""
        width="720"
        height="720"
        className="size-full object-cover"
      />
    </div>
  )
}
