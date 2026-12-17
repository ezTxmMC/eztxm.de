// Hides the contact addresses from the built site.
//
// The addresses come from the environment (CONTACT_EMAIL, BUSINESS_EMAIL, or the .env file).
// For each one this writes a handful of small maths puzzles to src/data/contact.json. Every
// puzzle holds the address encrypted (AES-256-GCM) with a key made from that puzzle's answer.
// The address and the answers are not in the repository or in the built site; the page can only
// open a puzzle after the visitor has solved it.
//
// This keeps the plain address out of the source and away from scrapers that read HTML or
// JavaScript. It does not stop a bot that runs the page and does the sums.
//
//   node --env-file-if-exists=.env scripts/sync-contact.ts

import { createCipheriv, pbkdf2Sync, randomBytes, randomInt } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const outFile = fileURLToPath(new URL('../src/data/contact.json', import.meta.url))

/** Keep in sync with src/lib/contact.ts. */
const ITERATIONS = 100_000
const PUZZLES = 12

const OPS = ['+', '-', '×'] as const

function puzzle(email: string) {
  const op = OPS[randomInt(OPS.length)]!
  let a = randomInt(2, op === '×' ? 10 : 20)
  let b = randomInt(2, 10)
  if (op === '-' && b > a) [a, b] = [b, a]
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b

  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const key = pbkdf2Sync(String(answer), salt, ITERATIONS, 32, 'sha256')
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  // WebCrypto expects the 16-byte auth tag appended to the ciphertext.
  const data = Buffer.concat([cipher.update(email, 'utf8'), cipher.final(), cipher.getAuthTag()])
  return {
    q: `${a} ${op} ${b}`,
    s: salt.toString('base64'),
    i: iv.toString('base64'),
    c: data.toString('base64'),
  }
}

const kinds = {
  contact: process.env.CONTACT_EMAIL?.trim() ?? '',
  business: process.env.BUSINESS_EMAIL?.trim() ?? '',
}

const result: Record<string, ReturnType<typeof puzzle>[]> = {}
for (const [kind, email] of Object.entries(kinds)) {
  result[kind] = email ? Array.from({ length: PUZZLES }, () => puzzle(email)) : []
  console.log(`  ${kind}: ${email ? `${PUZZLES} puzzles` : 'not set (the button stays hidden)'}`)
}

await writeFile(outFile, JSON.stringify(result) + '\n')
