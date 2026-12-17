import type { CSSProperties } from 'react'
import { Link } from 'react-router'

import { Seo } from '@/components/Seo'
import data from '@/data/novus-benchmarks.json'

type Metric = 0 | 1 // 0 = milliseconds, 1 = megabytes
const MS: Metric = 0
const MB: Metric = 1

const languages: Record<string, { label: string; version: string }> = data.languages
const runs = data.runs as unknown as Record<string, Record<string, [number, number]>>
const order = ['novus', 'cpp', 'rust', 'go', 'crystal', 'java', 'node', 'python']

const label = (l: string) => languages[l]?.label ?? l
const version = (l: string) => languages[l]?.version ?? ''
/** One run per language of a workload: [milliseconds, megabytes]. */
const runOf = (workload: string) => runs[workload] ?? {}

function fmt(value: number, unit: string) {
  if (unit === 'ms' && value >= 1000) return `${(value / 1000).toFixed(2)} s`
  const rounded = value < 10 ? Number(value.toFixed(2)) : Math.round(value * 10) / 10
  return `${rounded} ${unit}`
}

function winner(workload: string, metric: Metric) {
  let best = ''
  let bestValue = Infinity
  for (const [l, v] of Object.entries(runOf(workload))) {
    if (v[metric] < bestValue) {
      best = l
      bestValue = v[metric]
    }
  }
  return best
}

function Bars({ workload, metric }: { workload: string; metric: Metric }) {
  const run = runOf(workload)
  const best = Math.min(...Object.values(run).map((v) => v[metric]))
  const unit = metric === MS ? 'ms' : 'MB'
  return (
    <ul className="space-y-1.5" data-grow>
      {order
        .filter((l) => run[l])
        .map((l, i) => {
          const v = run[l]?.[metric] ?? 0
          const pct = Math.max(2, (best / v) * 100)
          const isNovus = l === 'novus'
          return (
            <li key={l} className="grid grid-cols-[4.5rem_1fr_5rem] items-center gap-3 text-sm">
              <span className={isNovus ? 'font-bold' : 'text-muted'}>{label(l)}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                <span
                  className={`grow-bar block h-full rounded-full ${isNovus ? 'bg-app' : 'bg-line-strong'}`}
                  style={{ width: `${pct}%`, '--grow-i': i } as CSSProperties}
                />
              </span>
              <span
                className={`text-right font-mono tabular-nums ${isNovus ? 'font-bold' : 'text-muted'}`}
              >
                {fmt(v, unit)}
              </span>
            </li>
          )
        })}
    </ul>
  )
}

export function Component() {
  const total = data.workloads.length
  const speedWins = data.workloads.filter((w) => winner(w.name, MS) === 'novus').length
  const memWins = data.workloads.filter((w) => winner(w.name, MB) === 'novus').length

  return (
    <div data-app="novus" className="space-y-20 pb-8 md:space-y-24">
      <Seo
        title="Novus benchmarks"
        path="/novus/benchmarks"
        description={`${total} workloads across ${data.categories.length} categories, Novus against C++, Rust, Go, Crystal, Java, Node.js and Python.`}
      />

      <header className="wrap pt-10 md:pt-16">
        <Link to="/novus" className="link text-[0.98rem]">
          ← Novus
        </Link>
        <h1 className="mt-4 text-[clamp(2.5rem,1.5rem+6vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight">
          Benchmarks
        </h1>
        <p className="lede mt-4">
          Every workload is implemented in all eight languages and checked for identical output.
          Novus is fastest in <strong className="font-mono">{speedWins}</strong> of {total}{' '}
          workloads and uses the least memory in <strong className="font-mono">{memWins}</strong>.
        </p>

        <dl className="mt-8 grid gap-x-10 gap-y-2 text-sm sm:grid-cols-2">
          {order.map((l) => (
            <div key={l} className="flex gap-3">
              <dt className="w-20 shrink-0 font-semibold">{label(l)}</dt>
              <dd className="min-w-0 truncate text-muted" title={version(l)}>
                {version(l)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">
          Bars show each language relative to the best result of that workload (longer is better).
          Lower numbers are better.
        </p>
      </header>

      {data.categories.map((cat) => {
        const workloads = data.workloads.filter((w) => w.category === cat.id)
        return (
          <section key={cat.id} className="wrap" aria-labelledby={`cat-${cat.id}`}>
            <h2 id={`cat-${cat.id}`} className="h-section mb-2">
              {cat.title}
            </h2>
            <p className="lede mb-8 !text-[1.05rem]">{cat.description}</p>
            <ul className="space-y-10">
              {workloads.map((w) => (
                <li key={w.name} className="border-t border-line pt-5">
                  <h3 className="text-xl font-bold">{w.title}</h3>
                  <p className="mb-4 text-muted">{w.description}</p>
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
                        Time
                      </p>
                      <Bars workload={w.name} metric={MS} />
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
                        Peak memory
                      </p>
                      <Bars workload={w.name} metric={MB} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
