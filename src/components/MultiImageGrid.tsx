import { useEffect, useState } from 'react';
import type { LightboxImageData } from './ImageViewerModal';

interface MultiImageGridProps {
  images: string[];
  authorName: string;
  authorHandle: string;
  caption?: string;
  credit?: string;
  sourceUrl?: string;
  compact?: boolean;
  onOpenImage?: (img: LightboxImageData) => void;
}

export function MultiImageGrid({
  images,
  authorName,
  authorHandle,
  caption,
  credit,
  sourceUrl,
  compact = false,
  onOpenImage,
}: MultiImageGridProps) {
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [isSinglePortrait, setIsSinglePortrait] = useState(false);

  const key = images.join('|');
  useEffect(() => {
    setFailed({});
    setIsSinglePortrait(false);
  }, [key]);

  const visible = images
    .map((url, originalIndex) => ({ url, slotKey: `${originalIndex}:${url}` }))
    .filter((entry) => entry.url && !failed[entry.slotKey]);
  if (visible.length === 0) return null;

  const openAt = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenImage?.({
      url,
      authorName,
      authorHandle,
      caption,
      credit,
      sourceUrl,
    });
  };

  if (visible.length === 1) {
    const entry = visible[0];
    return (
      <button
        type="button"
        onClick={(e) => openAt(entry.url, e)}
        className={`mt-2.5 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0B0D10] block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] ${
          isSinglePortrait || compact ? 'w-fit max-w-full' : 'w-full'
        }`}
        aria-label={`View full image shared by ${authorName}`}
      >
        <img
          src={entry.url}
          alt={caption ? caption.slice(0, 80) : `Shared by ${authorName}`}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > el.naturalWidth) {
              setIsSinglePortrait(true);
            }
          }}
          onError={() => setFailed((prev) => ({ ...prev, [entry.slotKey]: true }))}
          className={
            compact
              ? 'max-h-56 w-auto max-w-full object-cover block'
              : isSinglePortrait
                ? 'max-h-[520px] max-w-full w-auto object-contain block'
                : 'w-full max-h-[420px] object-cover object-center block'
          }
        />
      </button>
    );
  }

  if (visible.length === 2) {
    return (
      <div
        className={`mt-2.5 grid grid-cols-2 gap-1 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] ${
          compact ? 'max-w-[260px]' : 'w-full'
        }`}
      >
        {visible.map((entry, idx) => (
          <button
            key={entry.slotKey}
            type="button"
            onClick={(e) => openAt(entry.url, e)}
            className={`relative overflow-hidden bg-[#F7F9F9] dark:bg-[#0B0D10] cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] ${
              compact ? 'aspect-square' : 'aspect-[4/3]'
            }`}
            aria-label={`View image ${idx + 1} of ${visible.length}`}
          >
            <img
              src={entry.url}
              alt={`Attachment ${idx + 1} from ${authorName}`}
              referrerPolicy="no-referrer"
              onError={() => setFailed((prev) => ({ ...prev, [entry.slotKey]: true }))}
              className="w-full h-full object-cover block"
            />
          </button>
        ))}
      </div>
    );
  }

  if (visible.length === 3) {
    return (
      <div
        className={`mt-2.5 grid grid-cols-2 gap-1 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] ${
          compact ? 'max-w-[260px] h-[190px]' : 'w-full h-[290px]'
        }`}
      >
        <button
          type="button"
          onClick={(e) => openAt(visible[0].url, e)}
          className="relative overflow-hidden bg-[#F7F9F9] dark:bg-[#0B0D10] cursor-zoom-in h-full"
          aria-label="View image 1 of 3"
        >
          <img
            src={visible[0].url}
            alt={`Attachment 1 from ${authorName}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed((prev) => ({ ...prev, [visible[0].slotKey]: true }))}
            className="w-full h-full object-cover block"
          />
        </button>
        <div className="grid grid-rows-2 gap-1 h-full">
          {visible.slice(1).map((entry, idx) => (
            <button
              key={entry.slotKey}
              type="button"
              onClick={(e) => openAt(entry.url, e)}
              className="relative overflow-hidden bg-[#F7F9F9] dark:bg-[#0B0D10] cursor-zoom-in h-full"
              aria-label={`View image ${idx + 2} of 3`}
            >
              <img
                src={entry.url}
                alt={`Attachment ${idx + 2} from ${authorName}`}
                referrerPolicy="no-referrer"
                onError={() => setFailed((prev) => ({ ...prev, [entry.slotKey]: true }))}
                className="w-full h-full object-cover block"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mt-2.5 grid grid-cols-2 gap-1 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] ${
        compact ? 'max-w-[260px]' : 'w-full'
      }`}
    >
      {visible.slice(0, 4).map((entry, idx) => (
        <button
          key={entry.slotKey}
          type="button"
          onClick={(e) => openAt(entry.url, e)}
          className={`relative overflow-hidden bg-[#F7F9F9] dark:bg-[#0B0D10] cursor-zoom-in ${
            compact ? 'aspect-square' : 'aspect-[4/3]'
          }`}
          aria-label={`View image ${idx + 1} of ${visible.length}`}
        >
          <img
            src={entry.url}
            alt={`Attachment ${idx + 1} from ${authorName}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed((prev) => ({ ...prev, [entry.slotKey]: true }))}
            className="w-full h-full object-cover block"
          />
        </button>
      ))}
    </div>
  );
}
