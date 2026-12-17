/**
 * The contact addresses are not in the site. They sit in src/data/contact.json as small maths
 * puzzles whose answer is the key to the encrypted address (see scripts/sync-contact.ts).
 */

import puzzles from '@/data/contact.json'

export type ContactKind = 'contact' | 'business'

interface Puzzle {
  q: string
  s: string
  i: string
  c: string
}

/** Keep in sync with scripts/sync-contact.ts. */
const ITERATIONS = 100_000

const all = puzzles as Record<string, Puzzle[]>

/** Whether an address is set up for this kind at all. */
export const hasContact = (kind: ContactKind) => (all[kind]?.length ?? 0) > 0

const bytes = (b64: string) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))

/** A random puzzle, different from `not` when there is a choice. */
export function pickPuzzle(kind: ContactKind, not?: string): Puzzle | null {
  const list = all[kind] ?? []
  const options = list.filter((p) => p.q !== not)
  const pool = options.length > 0 ? options : list
  if (pool.length === 0) return null
  return pool[Math.floor(Math.random() * pool.length)] ?? null
}

/** The address when `answer` is right, otherwise null. */
export async function openPuzzle(puzzle: Puzzle, answer: string): Promise<string | null> {
  const clean = answer.trim()
  if (!/^-?\d{1,4}$/.test(clean)) return null
  try {
    const base = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(String(Number(clean))),
      'PBKDF2',
      false,
      ['deriveKey'],
    )
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: bytes(puzzle.s), iterations: ITERATIONS, hash: 'SHA-256' },
      base,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    )
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes(puzzle.i) },
      key,
      bytes(puzzle.c),
    )
    return new TextDecoder().decode(plain)
  } catch {
    // A wrong key fails the authentication check.
    return null
  }
}
