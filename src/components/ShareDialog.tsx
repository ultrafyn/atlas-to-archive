import { useState } from 'react';
import { useCreateShareLink, useListShareLinks, useRevokeShareLink } from '@/api/sharing.api';
import { Copy, Link2, Trash2, Loader, Check, X, Globe, Eye, Calendar } from 'lucide-react';

interface ShareDialogProps {
  locationId: number;
  locationTitle: string;
  onClose: () => void;
}

export const ShareDialog = ({ locationId, locationTitle, onClose }: ShareDialogProps) => {
  const [expiresInDays, setExpiresInDays] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const { mutate: createShare, isPending } = useCreateShareLink();
  const { data: shareLinks = [] } = useListShareLinks();
  const { mutate: revokeShare } = useRevokeShareLink();

  const currentLocationShares = shareLinks.filter((link) => link.location.id === locationId);

  const handleCreateShare = () => {
    createShare({
      locationId,
      expiresInDays,
    });
    setExpiresInDays(null);
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="share-dialog-overlay">
      <div className="share-dialog-container">
        <div className="share-dialog-header bg-slate-50 border-b border-slate-200">
          <div className="share-dialog-header-content">
            <div className="share-dialog-header-icon text-teal-700">
              <Link2 size={24} />
            </div>
            <div className="flex flex-col">
              <h2 className="share-dialog-header-title">Share</h2>
              <p className="share-dialog-header-location text-slate-500 text-sm">{locationTitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Close dialog"
            className="share-dialog-close-btn text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="share-dialog-form">
          <div className="share-dialog-form-group">
            <label className="share-dialog-form-label">Link Expiration</label>
            <select
              value={expiresInDays ?? ''}
              onChange={(e) => setExpiresInDays(e.target.value ? parseInt(e.target.value) : null)}
              className="share-dialog-select"
            >
              <option value="">Never expires</option>
              <option value="1">1 day</option>
              <option value="7">1 week</option>
              <option value="30">1 month</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleCreateShare}
            disabled={isPending}
            className="share-dialog-create-btn"
          >
            {isPending ? (
              <>
                <Loader size={18} /> Creating...
              </>
            ) : (
              <>
                <Globe size={18} /> Create Share Link
              </>
            )}
          </button>
        </div>

        {currentLocationShares.length > 0 && (
          <div className="share-dialog-links-section">
            <h3 className="share-dialog-links-header">
              <Check className="share-dialog-links-header-icon" size={20} />
              Active Links
              <span className="share-dialog-links-badge">{currentLocationShares.length}</span>
            </h3>
            <div className="share-dialog-links-list">
              {currentLocationShares.map((link) => (
                <div key={link.id} className="share-dialog-link-item">
                  <p className="share-dialog-link-url">{link.share_url}</p>
                  <div className="share-dialog-link-meta">
                    <div className="share-dialog-link-meta-item">
                      <Eye size={14} />
                      Views: <span className="font-semibold">{link.view_count}</span>
                    </div>
                    {link.expires_at && (
                      <div className="share-dialog-link-meta-item">
                        <Calendar size={14} />
                        Expires: <span className="font-semibold">{new Date(link.expires_at).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="share-dialog-link-buttons">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(link.share_url)}
                      className="share-dialog-copy-btn"
                      title="Copy link"
                    >
                      {copied === link.share_url ? (
                        <>
                          <Check size={16} /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={16} /> Copy
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => revokeShare(link.token)}
                      className="share-dialog-revoke-btn"
                      title="Revoke link"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="share-dialog-close-btn-full"
        >
          Close
        </button>
      </div>
    </div>
  );
};
