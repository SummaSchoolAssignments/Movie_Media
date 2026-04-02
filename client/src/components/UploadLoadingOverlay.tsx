interface UploadLoadingOverlayProps {
  isVisible: boolean;
  message?: string;
}

export default function UploadLoadingOverlay({ 
  isVisible, 
  message = 'Uploading your movie...' 
}: UploadLoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="upload-overlay">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p className="loading-text">{message}</p>
      </div>
    </div>
  );
}
