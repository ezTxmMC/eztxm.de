import { mkdir, readFile, rename, rm, writeFile, copyFile } from 'node:fs/promises'
import { join } from 'node:path'

import { parseSiteConfig, type SiteConfig } from '../src/lib/siteConfig.ts'

export interface Stored {
  updatedAt: string
  config: SiteConfig
}

/** One JSON file. Writes go to a temp file first, so a crash can't leave half a config. */
export class ConfigStore {
  private readonly dir: string
  private readonly file: string
  private readonly backup: string

  constructor(dir: string) {
    this.dir = dir
    this.file = join(dir, 'site-config.json')
    this.backup = join(dir, 'site-config.previous.json')
  }

  async read(): Promise<Stored | null> {
    let raw: string
    try {
      raw = await readFile(this.file, 'utf8')
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw err
    }
    try {
      const data = JSON.parse(raw) as { updatedAt?: unknown; config?: unknown }
      const parsed = parseSiteConfig(data.config)
      if (!parsed.ok || typeof data.updatedAt !== 'string') throw new Error('invalid stored config')
      return { updatedAt: data.updatedAt, config: parsed.value }
    } catch {
      // A corrupt file must not take the public site down; it just falls back to defaults.
      console.error(JSON.stringify({ event: 'store.corrupt', file: this.file }))
      return null
    }
  }

  async write(config: SiteConfig): Promise<Stored> {
    await mkdir(this.dir, { recursive: true })
    const stored: Stored = { updatedAt: new Date().toISOString(), config }
    const tmp = `${this.file}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(stored, null, 2) + '\n', { mode: 0o600 })
    await copyFile(this.file, this.backup).catch(() => {})
    await rename(tmp, this.file)
    return stored
  }

  async clear(): Promise<void> {
    await copyFile(this.file, this.backup).catch(() => {})
    await rm(this.file, { force: true })
  }
}
