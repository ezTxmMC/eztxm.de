import type { ReactNode } from 'react'

interface Props {
  title: string
  children?: ReactNode
  /** Right-aligned action, such as a link to the full list. */
  action?: ReactNode
  id?: string
}

export function SectionHead({ title, children, action, id }: Props) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-10">
      <div className="space-y-3">
        <h2 id={id} className="h-section">
          {title}
        </h2>
        {children && <p className="lede !text-[1.05rem]">{children}</p>}
      </div>
      {action}
    </div>
  )
}
