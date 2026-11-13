import { useState } from 'react';
import { useGenerateReport, useReportStatus, useDownloadReport } from '@/api/reports.api';
import { FileText, CheckCircle, AlertCircle, Loader, Download, X } from 'lucide-react';

interface ReportDialogProps {
  locationId: number;
  locationTitle: string;
  onClose: () => void;
}

export const ReportDialog = ({ locationId, locationTitle, onClose }: ReportDialogProps) => {
  const [reportId, setReportId] = useState<number | null>(null);
  const { mutate: generateReport, isPending: isGenerating } = useGenerateReport();
  const { data: reportStatus } = useReportStatus(reportId);
  const { mutate: downloadReport, isPending: isDownloading } = useDownloadReport();

  const handleGenerateReport = () => {
    generateReport(
      { locationId, title: `Report for ${locationTitle}` },
      {
        onSuccess: (data) => {
          setReportId(data.data.id);
        },
      }
    );
  };

  const handleDownload = () => {
    if (reportId) {
      downloadReport(reportId);
    }
  };

  return (
    <div className="report-dialog-overlay">
      <div className="report-dialog-container">
        <div className="report-dialog-header bg-slate-50 border-b border-slate-200">
          <div className="report-dialog-header-content">
            <div className="report-dialog-header-icon text-teal-700">
              <FileText size={24} />
            </div>
            <h2 className="report-dialog-header-title">Generate Report</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Close dialog"
            className="report-dialog-close-btn text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="report-dialog-content">
          {!reportId ? (
            <>
              <div className="report-dialog-info-box">
                <p className="report-dialog-info-text">
                  Generate a PDF report for <span className="report-dialog-info-location">{locationTitle}</span>
                </p>
                <p className="report-dialog-info-description">Includes land details, mapped boundary, and all boundary coordinates</p>
              </div>
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={isGenerating}
                className="report-dialog-button"
              >
                {isGenerating ? (
                  <>
                    <Loader size={18} /> Generating...
                  </>
                ) : (
                  <>
                    <FileText size={18} /> Generate Report
                  </>
                )}
              </button>
            </>
          ) : reportStatus ? (
            <>
              {reportStatus.status === 'completed' && (
                <div className="report-dialog-status report-dialog-status-success">
                  <CheckCircle size={24} />
                  <div>
                    <p className="report-dialog-status-title">Report Ready!</p>
                    <p className="report-dialog-status-description">Your PDF report has been generated successfully</p>
                  </div>
                </div>
              )}

              {reportStatus.status === 'failed' && (
                <div className="report-dialog-status report-dialog-status-error">
                  <AlertCircle size={24} />
                  <div>
                    <p className="report-dialog-status-title">Generation Failed</p>
                    <p className="report-dialog-status-description">An error occurred while generating the report</p>
                  </div>
                </div>
              )}

              {reportStatus.status === 'processing' && (
                <div className="report-dialog-status report-dialog-status-processing">
                  <Loader size={24} />
                  <div>
                    <p className="report-dialog-status-title">Generating Report</p>
                    <p className="report-dialog-status-description">This may take a few moments...</p>
                  </div>
                </div>
              )}

              {reportStatus.status === 'completed' && (
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="report-dialog-download-btn"
                >
                  {isDownloading ? (
                    <>
                      <Loader size={18} /> Downloading...
                    </>
                  ) : (
                    <>
                      <Download size={18} /> Download PDF
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setReportId(null);
                  onClose();
                }}
                className="report-dialog-cancel-btn"
              >
                {reportStatus.status === 'completed' ? 'Close' : 'Cancel'}
              </button>
            </>
          ) : (
            <div className="report-dialog-status report-dialog-status-processing">
              <Loader size={24} />
              <div>
                <p className="report-dialog-status-title">Initializing</p>
                <p className="report-dialog-status-description">Preparing report generation...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
