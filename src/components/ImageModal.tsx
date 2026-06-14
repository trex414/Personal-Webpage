import { X } from 'lucide-react';

interface ImageModalProps {
  image: {
    src: string;
    description: string;
  };
  onClose: () => void;
}

const ImageModal = ({ image, onClose }: ImageModalProps) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full max-h-[90vh] overflow-auto">
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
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
