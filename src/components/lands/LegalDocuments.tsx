import { useState } from 'react'
import { FileUp, Trash2, Download, AlertCircle } from 'lucide-react'
import { useLegalDocuments, useUploadLegalDocument, useDeleteLegalDocument } from '@/hooks/useLegalDocuments'
import { getDocumentDownloadUrl } from '@/lib/document-download'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface LegalDocumentsProps {
  locationId: number
}

const DOCUMENT_TYPES = {
  survey_plan: 'Survey Plan',
  title_deed: 'Title Deed / Certificate of Occupancy',
  registration_cert: 'Government Registration Certificate',
  other: 'Other',
}

export const LegalDocuments = ({ locationId }: LegalDocumentsProps) => {
  const { data: documents, isLoading } = useLegalDocuments(locationId)
  const uploadDocument = useUploadLegalDocument(locationId)
  const deleteDocument = useDeleteLegalDocument(locationId)

  const [showUploadForm, setShowUploadForm] = useState(false)
  const [selectedType, setSelectedType] = useState<keyof typeof DOCUMENT_TYPES>('survey_plan')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentName, setDocumentName] = useState('')
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  const handleDownload = async (documentId: number) => {
    setDownloadingId(documentId)
    try {
      const url = await getDocumentDownloadUrl(locationId, documentId)
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.click()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Document download failed.')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedFile || !documentName.trim()) {
      return
    }

    const formData = new FormData()
    formData.append('document_type', selectedType)
    formData.append('document_name', documentName)
    formData.append('document_file', selectedFile)

    uploadDocument.mutate(formData, {
      onSuccess: () => {
        setShowUploadForm(false)
        setSelectedFile(null)
        setDocumentName('')
        setSelectedType('survey_plan')
      },
    })
  }

  const handleDelete = (documentId: number) => {
    if (confirm('Are you sure you want to delete this document?')) {
      deleteDocument.mutate(documentId)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  if (isLoading) {
    return (
      <div className="legal-documents-container">
        <div className="legal-documents-loading">Loading documents...</div>
      </div>
    )
  }

  return (
    <div className="legal-documents-container">
      <div className="legal-documents-header">
        <h3 className="legal-documents-title">Legal Documents</h3>
        <button
          type="button"
          onClick={() => setShowUploadForm(!showUploadForm)}
          className="legal-documents-button"
        >
          <FileUp size={16} />
          {showUploadForm ? 'Cancel' : 'Upload Document'}
        </button>
      </div>

      {showUploadForm && (
        <form onSubmit={handleUpload} className="legal-documents-form">
          <div className="legal-documents-form-group">
            <label className="legal-documents-label">Document Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as keyof typeof DOCUMENT_TYPES)}
              className="legal-documents-select"
            >
              {Object.entries(DOCUMENT_TYPES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div className="legal-documents-form-group">
            <label className="legal-documents-label">Document Name</label>
            <input
              type="text"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="e.g., Survey Plan 2024"
              className="legal-documents-input"
              required
            />
          </div>

          <div className="legal-documents-form-group">
            <label className="legal-documents-label">Select File</label>
            <input
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              className="legal-documents-input-file"
              required
            />
            {selectedFile && (
              <div className="legal-documents-file-info">
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={uploadDocument.isPending || !selectedFile}
            className="legal-documents-submit-button"
          >
            {uploadDocument.isPending ? 'Uploading...' : 'Upload Document'}
          </button>
        </form>
      )}

      {documents && documents.length > 0 ? (
        <div className="legal-documents-list">
          {documents.map((doc) => (
            <div key={doc.id} className="legal-documents-item">
              <div className="legal-documents-item-content">
                <div className="legal-documents-item-type">
                  {DOCUMENT_TYPES[doc.document_type as keyof typeof DOCUMENT_TYPES]}
                </div>
                <div className="legal-documents-item-name">{doc.document_name}</div>
                <div className="legal-documents-item-meta">
                  {formatFileSize(doc.file_size)} • Uploaded by {doc.uploaded_by_email}
                </div>
              </div>
              <div className="legal-documents-item-actions">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void handleDownload(doc.id)}
                  disabled={downloadingId !== null}
                  aria-label={`Download ${doc.document_name}`}
                  className="legal-documents-item-button download"
                  title="Download"
                >
                  <Download size={16} />
                </Button>
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  className="legal-documents-item-button delete"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="legal-documents-empty">
          <AlertCircle size={24} />
          <p>No legal documents uploaded yet</p>
          <small>Upload your survey plan, title deed, and other documents to verify ownership</small>
        </div>
      )}
    </div>
  )
}
