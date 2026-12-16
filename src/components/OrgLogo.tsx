import { useState } from 'react'

interface Props {
  src: string
  name: string
  /** Size and shape, e.g. "size-11 rounded-lg". */
  className?: string
}

/** A team's logo, or its first letter when there is none (or the image fails to load). */
export function OrgLogo({ src, name, className = 'size-11 rounded-lg' }: Props) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center bg-surface-2 font-bold text-muted ring-1 ring-fg/10 ${className}`}
      >
        {name.charAt(0).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 object-cover ring-1 ring-fg/10 ${className}`}
    />
  )
}
