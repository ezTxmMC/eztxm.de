import { SectionHead } from '@/components/SectionHead'
import { useSiteConfig } from '@/hooks/useSiteConfig'

export function StackSection() {
  const { stack } = useSiteConfig()
  return (
    <section className="wrap" aria-labelledby="stack-title">
      <SectionHead title="What I work with" id="stack-title">
        From the compiler to the server rack.
      </SectionHead>

      <div className="grid gap-10 sm:grid-cols-3">
        {stack.groups.map((group) => (
          <div key={group.name}>
            <h3 className="mb-4 border-b border-line pb-3 text-base font-bold">{group.name}</h3>
            <ul className="space-y-1.5 text-[1.05rem]">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-10 max-w-2xl text-muted">
        <span className="font-semibold text-fg">Learning right now:</span>{' '}
        {stack.learning.join(', ')}.
      </p>
    </section>
  )
}
