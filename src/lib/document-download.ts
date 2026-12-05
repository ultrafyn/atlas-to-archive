import { supabase } from '@/integrations/supabase/client'

export const DOCUMENT_DOWNLOAD_TTL_SECONDS = 300

/** Resolve a fresh, RLS-authorized URL only at the moment of download. */
export async function getDocumentDownloadUrl(locationId: number, documentId: number) {
  const { data: document, error } = await supabase.from('legal_documents')
    .select('storage_path').eq('id', documentId).eq('location_id', locationId).single()
  if (error || !document) throw new Error('You no longer have access to this document.')
  // Storage SELECT policies recheck the registered document and current land access.
  const result = await supabase.storage.from('legal-documents')
    .createSignedUrl(document.storage_path, DOCUMENT_DOWNLOAD_TTL_SECONDS)
  if (result.error || !result.data?.signedUrl) throw new Error('Document download is unavailable.')
  return result.data.signedUrl
}