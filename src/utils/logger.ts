export const logger = {
  api: (action: string, data?: unknown) => console.log(`[API] ${action}`, data),
  sync: (action: string, data?: unknown) => console.log(`[SYNC] ${action}`, data),
  network: (action: string, data?: unknown) => console.log(`[NETWORK] ${action}`, data),
  error: (action: string, error: unknown) => console.error(`[ERROR] ${action}`, error),
  success: (action: string, data?: unknown) => console.log(`[SUCCESS] ${action}`, data),
}
