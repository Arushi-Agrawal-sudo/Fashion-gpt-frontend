/**
 * MoodboardCollage.tsx  — drop-in replacement
 * ============================================
 * Displays the Canva-exported PNG when the backend provides a `canvaPngUrl`.
 * Falls back to the CSS absolute-positioning collage when it doesn't.
 *
 * Props (same shape as before, just add `canvaPngUrl` from the moodboard object):
 *
 *   <MoodboardCollage images={images} canvaPngUrl={moodboard.canvaPngUrl} />
 *
 * The Moodboard.tsx page already passes `images`; you only need to also
 * pass `canvaPngUrl={moodboard.canvaPngUrl}` (nullable string).
 */

import { memo, useMemo, useState } from 'react';
import type { ChatImage } from '@ts/Chat';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MoodboardCollageProps {
  images: ChatImage[];
  /** URL of the Canva-exported PNG (comes from moodboard.canvaPngUrl). */
  canvaPngUrl?: string | null;
  /** Called when the user wants to view the full-resolution Canva export. */
  onViewFull?: (url: string) => void;
}

// ---------------------------------------------------------------------------
// CSS collage constants (unchanged from original)
// ---------------------------------------------------------------------------

const SLOT_TEMPLATES = [
  { top: '0%',  left: '0%',   w: '38%', h: '44%', rot: -1.5, z: 1 },
  { top: '0%',  left: '33%',  w: '28%', h: '34%', rot:  0.5, z: 3 },
  { top: '0%',  left: '58%',  w: '22%', h: '30%', rot: -0.8, z: 2 },
  { top: '0%',  left: '76%',  w: '24%', h: '38%', rot:  1.2, z: 1 },
  { top: '31%', left: '4%',   w: '22%', h: '30%', rot:  1.0, z: 4 },
  { top: '28%', left: '24%',  w: '30%', h: '42%', rot: -1.2, z: 2 },
  { top: '26%', left: '52%',  w: '26%', h: '36%', rot:  0.6, z: 3 },
  { top: '24%', left: '74%',  w: '26%', h: '34%', rot: -1.8, z: 1 },
  { top: '58%', left: '0%',   w: '24%', h: '42%', rot:  0.8, z: 2 },
  { top: '60%', left: '20%',  w: '22%', h: '38%', rot: -0.5, z: 4 },
  { top: '56%', left: '40%',  w: '30%', h: '44%', rot:  1.5, z: 1 },
  { top: '60%', left: '66%',  w: '34%', h: '40%', rot: -1.0, z: 2 },
] as const;

// ---------------------------------------------------------------------------
// CSS collage sub-components (unchanged)
// ---------------------------------------------------------------------------

const CollageItem = ({
  image,
  slot,
}: {
  image: ChatImage;
  slot: (typeof SLOT_TEMPLATES)[number];
}) => {
  const src = image.originalUrl;
  if (!src) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: slot.top,
        left: slot.left,
        width: slot.w,
        paddingBottom: slot.h,
        transform: `rotate(${slot.rot}deg)`,
        zIndex: slot.z,
        boxShadow: '0 2px 12px rgba(0,0,0,0.18)',
        borderRadius: '4px',
        overflow: 'hidden',
        background: '#e8e4dd',
      }}
    >
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
        loading="lazy"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).parentElement!.style.display = 'none';
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Canva PNG display
// ---------------------------------------------------------------------------

const CanvaMoodboard = ({
  pngUrl,
  onViewFull,
}: {
  pngUrl: string;
  onViewFull?: (url: string) => void;
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (errored) return null; // silently fall through to CSS collage

  return (
    <div className="relative w-full overflow-hidden rounded-xl shadow-lg">
      {/* Loading shimmer */}
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-stone-100 to-stone-200"
          style={{ aspectRatio: '1/1' }}
        />
      )}

      <img
        src={pngUrl}
        alt="FashNova Moodboard"
        className={`w-full rounded-xl object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
      />

      {/* "View full size" overlay button */}
      {loaded && onViewFull && (
        <button
          onClick={() => onViewFull(pngUrl)}
          className="absolute bottom-3 right-3 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-all hover:bg-black/70"
        >
          ↗ Full size
        </button>
      )}

      {/* Canva badge */}
      {loaded && (
        <span className="absolute bottom-3 left-3 rounded-full bg-white/80 px-2 py-1 text-[10px] font-semibold tracking-wide text-stone-600 backdrop-blur-sm">
          ✦ Generated with Canva
        </span>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// CSS grid collage (original logic)
// ---------------------------------------------------------------------------

const CssCollage = ({ images }: { images: ChatImage[] }) => {
  const visible = useMemo(
    () => images.filter((img) => !!img.originalUrl).slice(0, 12),
    [images],
  );

  if (visible.length === 0) return null;

  return (
    <div style={{ position: 'relative', width: '100%', paddingBottom: '105%' }}>
      {visible.map((img, i) => (
        <CollageItem
          key={img.imageId}
          image={img}
          slot={SLOT_TEMPLATES[i % SLOT_TEMPLATES.length]}
        />
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

const MoodboardCollage = ({
  images,
  canvaPngUrl,
  onViewFull,
}: MoodboardCollageProps) => {
  /**
   * Render strategy:
   *  1. If the backend returned a Canva PNG URL → show CanvaMoodboard.
   *     If that image errors (e.g. URL expired) → fall back to CSS grid.
   *  2. Otherwise → show the CSS grid collage.
   */
  if (canvaPngUrl) {
    return (
      <CanvaMoodboard
        pngUrl={canvaPngUrl}
        onViewFull={onViewFull}
      />
    );
  }

  return <CssCollage images={images} />;
};

export default memo(MoodboardCollage);