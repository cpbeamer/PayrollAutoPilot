import { PortalAdapter } from './types'
import { LCPTrackerAdapter } from './portal/lcp-tracker'
import { EComplyAdapter } from './portal/ecomply'
import { DIRCAAdapter } from './portal/dir-ca'
import { EmailAdapter } from './portal/email'

const adapters: Record<string, PortalAdapter> = {
  lcpTracker: new LCPTrackerAdapter(),
  eComply: new EComplyAdapter(),
  dirCa: new DIRCAAdapter(),
  email: new EmailAdapter(),
}

export function getAdapter(name: string): PortalAdapter {
  const adapter = adapters[name]
  if (!adapter) {
    throw new Error(`Unknown adapter: ${name}`)
  }
  return adapter
}

export function listAdapters(): string[] {
  return Object.keys(adapters)
}

export * from './types'