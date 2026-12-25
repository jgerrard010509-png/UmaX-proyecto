import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';

export interface LightboxImageData {
  url: string;
  authorName: string;
  authorHandle: string;
  caption?: string;
  credit?: string;
  sourceUrl?: string;
}

interface ImageViewerModalProps {
  image: LightboxImageData;
  onClose: () => void;
}

export function ImageViewerModal({ image, onClose }: ImageViewerModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Image posted by ${image.authorName}`}
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed top-[calc(1rem+env(safe-area-inset-top))] right-4 z-[75] w-10 h-10 rounded-full bg-black/70 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 transition-colors"
        aria-label="Close image viewer"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="max-w-[94vw] max-h-[80dvh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={image.url}
          alt={image.caption || `Image by ${image.authorName}`}
          referrerPolicy="no-referrer"
          className="max-w-[94vw] max-h-[78dvh] w-auto h-auto object-contain rounded-xl shadow-2xl select-none"
        />
      </div>

      <div
        className="mt-3 max-w-2xl w-full text-center px-3 space-y-1"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-[13px] text-white/90 font-semibold flex items-center justify-center gap-1.5 flex-wrap">
          <span>{image.authorName}</span>
          <span className="text-white/55 font-normal">@{image.authorHandle}</span>
          {image.credit && (
            <>
              <span className="text-white/35">·</span>
              {image.sourceUrl ? (
                <a
                  href={image.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#1D9BF0] hover:underline font-medium"
                >
                  {image.credit}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-white/65 font-normal">{image.credit}</span>
              )}
            </>
          )}
        </div>
        {image.caption && (
          <p className="text-[12px] text-white/70 line-clamp-2">{image.caption}</p>
        )}
      </div>
    </div>
  );
}
