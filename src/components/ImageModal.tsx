import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ImageModalProps {
  image: {
    src: string;
    description: string;
  };
  onClose: () => void;
}

const ImageModal = ({ image, onClose }: ImageModalProps) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Project image preview"
    >
      <div className="relative max-w-4xl w-full max-h-[90vh] overflow-auto">
        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute -top-12 right-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded text-white hover:text-gray-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Close modal"
        >
          <X size={24} />
        </button>
        <div 
          className="bg-white rounded-lg p-4"
          onClick={e => e.stopPropagation()}
        >
          <img 
            src={image.src} 
            alt={image.description}
            className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
          />
          <p className="mt-4 text-gray-700 text-center">{image.description}</p>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
