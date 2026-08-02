import { useState, type ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';

interface SmartImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

const SmartImage = ({ fallbackLabel = 'Image unavailable', alt, onError, ...props }: SmartImageProps) => {
  const [failed, setFailed] = useState(false);

  if (failed || !props.src) {
    return (
      <div
        className={`${props.className ?? ''} flex min-h-36 items-center justify-center bg-gradient-to-br from-primary-50 to-gray-100 p-6 text-center text-gray-600`}
        role="img"
        aria-label={alt || fallbackLabel}
      >
        <div>
          <ImageOff className="mx-auto mb-2" aria-hidden="true" />
          <span className="text-sm font-medium">{fallbackLabel}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      {...props}
      alt={alt}
      onError={event => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
};

export default SmartImage;
