import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ single: vi.fn(), sign: vi.fn() }))
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ single: mocks.single }) }) }) }),
  storage: { from: () => ({ createSignedUrl: mocks.sign }) },
} }))
import { getDocumentDownloadUrl } from '@/lib/document-download'

describe('Document download authorization', () => {
  beforeEach(() => vi.clearAllMocks())
  it('rechecks document access and signs for exactly five minutes per download', async () => {
    mocks.single.mockResolvedValue({ data: { storage_path: '42/doc.pdf' }, error: null })
    mocks.sign.mockResolvedValue({ data: { signedUrl: 'https://example.invalid/download' }, error: null })
    await getDocumentDownloadUrl(42, 9)
    await getDocumentDownloadUrl(42, 9)
    expect(mocks.single).toHaveBeenCalledTimes(2)
    expect(mocks.sign).toHaveBeenCalledWith('42/doc.pdf', 300)
  })
  it('never signs when current document authorization is denied', async () => {
    mocks.single.mockResolvedValue({ data: null, error: { message: 'Not found' } })
    await expect(getDocumentDownloadUrl(42, 9)).rejects.toThrow('no longer have access')
    expect(mocks.sign).not.toHaveBeenCalled()
  })
})