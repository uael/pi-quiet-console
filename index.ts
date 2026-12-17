import { appendFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { format } from 'node:util'
import { getAgentDir, type ExtensionAPI } from '@earendil-works/pi-coding-agent'

// A console call writes straight to the terminal, where the TUI then shows it over its prompt. While the TUI runs, each
// call goes to a log file instead, and an error also shows as a notification, so that nothing fails in silence.
// The state lives on globalThis: a /reload runs this module again, and the console must be wrapped only once.
const METHODS = ['log', 'info', 'warn', 'error', 'debug'] as const
type Method = (typeof METHODS)[number]
type State = { originals: Record<Method, (...args: unknown[]) => void>; notify?: (text: string) => void }
const KEY = Symbol.for('pi-quiet-console')
const state = () => (globalThis as Record<symbol, State | undefined>)[KEY]

export default function (pi: ExtensionAPI) {
  pi.on('session_start', (_event, ctx) => {
    if (ctx.mode !== 'tui') return
    const log = join(getAgentDir(), 'logs', 'console.log')
    let current = state()
    if (!current) {
      current = { originals: Object.fromEntries(METHODS.map(m => [m, console[m]])) as State['originals'] }
      ;(globalThis as Record<symbol, State | undefined>)[KEY] = current
      mkdirSync(join(getAgentDir(), 'logs'), { recursive: true })
      for (const method of METHODS)
        console[method] = (...args: unknown[]) => {
          const text = format(...args)
          appendFileSync(log, `${new Date().toISOString()} ${method} ${text}\n`)
          if (method === 'error') state()?.notify?.(text.split('\n')[0]!.slice(0, 200))
        }
    }
    current.notify = text => ctx.ui.notify(text, 'error')
  })

  pi.on('session_shutdown', () => {
    const current = state()
    if (!current) return
    for (const method of METHODS) console[method] = current.originals[method]
    delete (globalThis as Record<symbol, State | undefined>)[KEY]
  })
}
