// Creates the values the API needs in .env:
//
//   node server/hash-password.ts
//
// The password is read without echo and never written to disk or shell history.

import { randomBytes } from 'node:crypto'
import { createInterface } from 'node:readline'

import { hashPassword } from './auth.ts'

function readHidden(prompt: string): Promise<string> {
  // Piped input (CI, scripts): read one line.
  if (!process.stdin.isTTY) {
    return new Promise((res) => {
      const rl = createInterface({ input: process.stdin })
      rl.once('line', (line) => {
        rl.close()
        res(line)
      })
    })
  }
  return new Promise((res, rej) => {
    process.stdout.write(prompt)
    const stdin = process.stdin
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    let value = ''
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.off('data', onData)
          process.stdout.write('\n')
          return res(value)
        }
        if (ch === '\u0003') {
          stdin.setRawMode(false)
          return rej(new Error('Cancelled'))
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1)
        else value += ch
      }
    }
    stdin.on('data', onData)
  })
}

const password = await readHidden('New admin password: ')
if (password.length < 12) {
  console.error('Use at least 12 characters. A long passphrase is better than a short complex one.')
  process.exit(1)
}
if (process.stdin.isTTY) {
  const again = await readHidden('Repeat it: ')
  if (again !== password) {
    console.error('The two entries differ.')
    process.exit(1)
  }
}

const hash = await hashPassword(password)
const secret = randomBytes(32).toString('base64url')

console.log('\nPut these two lines into .env (single quotes keep the $ signs literal):\n')
console.log(`ADMIN_PASSWORD_HASH='${hash}'`)
console.log(`SESSION_SECRET='${secret}'`)
console.log('\nKeep .env private. It is already in .gitignore.')
