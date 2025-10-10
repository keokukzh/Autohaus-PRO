import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from './Icon';

interface ImageGalleryModalProps {
  images: string[];
  initialIndex: number;
  onClose: () => void;
}

const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({ images, initialIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  const handlePrev = useCallback(() => {
    setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  const handleClose = useCallback(() => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
    }, 200); // Match animation duration
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') handleClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleNext, handlePrev, handleClose]);
  
  useEffect(() => {
    // Scroll the active thumbnail into view
    const container = thumbnailContainerRef.current;
    if (container) {
        const activeThumbnail = container.children[currentIndex] as HTMLElement;
        if (activeThumbnail) {
            const containerRect = container.getBoundingClientRect();
            const thumbnailRect = activeThumbnail.getBoundingClientRect();
            
            const isVisible =
                thumbnailRect.left >= containerRect.left &&
                thumbnailRect.right <= containerRect.right;

            if (!isVisible) {
                 activeThumbnail.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'center'
                });
            }
        }
    }
  }, [currentIndex]);


  return (
    <div
      className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4 transition-opacity duration-200 ${isAnimatingOut ? 'opacity-0' : 'opacity-100'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Image Gallery"
      onClick={handleClose}
    >
      {/* Header with counter and close button */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <div className="bg-black/40 text-white text-sm px-3 py-1.5 rounded-lg">
            {currentIndex + 1} / {images.length}
        </div>
        <button onClick={handleClose} className="p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors" aria-label="Close Gallery">
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Main image and navigation */}
      <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors"
          aria-label="Previous image"
        >
          <ChevronLeftIcon className="w-8 h-8" />
        </button>

        {/* Image Display */}
        <div className="max-w-full max-h-full flex items-center justify-center p-16">
           <img
                key={currentIndex}
                src={images[currentIndex]}
                alt={`Gallery image ${currentIndex + 1}`}
                className="max-w-full max-h-full object-contain rounded-lg animate-fade-in-fast"
            />
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors"
          aria-label="Next image"
        >
          <ChevronRightIcon className="w-8 h-8" />
        </button>
      </div>

      {/* Thumbnail strip */}
      <div
        ref={thumbnailContainerRef}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto p-2 bg-black/40 rounded-lg max-w-[80vw]"
        onClick={(e) => e.stopPropagation()}
      >
        {images.map((url, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`flex-shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-all duration-200 ${currentIndex === index ? 'border-primary scale-105' : 'border-transparent opacity-60 hover:opacity-100 hover:border-gray-400'}`}
            aria-label={`Go to image ${index + 1}`}
          >
            <img src={url} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ImageGalleryModal;
