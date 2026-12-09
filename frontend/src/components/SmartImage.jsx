import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { assetUrl } from '../services/apiClient';

// Shows an uploaded image, with a neutral fallback if the file is missing
export default function SmartImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-charcoal-light text-concrete/50 ${className}`} role="img" aria-label={alt}>
        <ImageOff size={32} aria-hidden="true" />
      </div>
    );
  }
  return <img src={assetUrl(src)} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} />;
}
