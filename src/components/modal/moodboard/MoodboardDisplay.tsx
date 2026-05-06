import { useRef, useState } from 'react';
import { HiRefresh, HiDownload } from 'react-icons/hi';

import type { Moodboard } from '@ts/Moodboard';
import type { ChatImage } from '@ts/Chat';
import { ColorChip, MoodboardSection, SectionTitle } from './VisualComponents';

interface MoodboardDisplayProps {
  images: ChatImage[];
  moodboard: Moodboard;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

// ─── Groq HTML Moodboard rendered in a sandboxed iframe ───────────────────────

const GroqMoodboardFrame = ({
  html,
  title,
}: {
  html: string;
  title: string;
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Download the moodboard as an HTML file (can be opened / printed as PDF)
  const handleDownload = () => {
    setDownloading(true);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${title.replace(/\s+/g, '_')}_moodboard.html`;
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setDownloading(false), 1000);
  };

  // Encode HTML as a data URI for the iframe src — avoids same-origin issues
  const srcDoc = html;

  return (
    <div className='relative w-full overflow-hidden rounded-xl shadow-2xl'>
      {/* The moodboard renders here — 900×1200 Groq canvas scaled to fit */}
      <div
        className='relative w-full overflow-hidden bg-black'
        style={{ paddingTop: `${(1200 / 900) * 100}%` }}  // 4:3 → 900:1200 aspect
      >
        <iframe
          ref={iframeRef}
          srcDoc={srcDoc}
          title={title}
          sandbox='allow-same-origin'        // no scripts from iframe
          className='absolute inset-0 w-full h-full border-0'
          style={{
            // Scale the 900px-wide Groq canvas to fill container width
            // using CSS transform scale on the iframe itself
            transformOrigin: 'top left',
          }}
          scrolling='no'
        />
      </div>

      {/* Download button overlay */}
      <button
        onClick={handleDownload}
        disabled={downloading}
        title='Download moodboard'
        className='absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full
                   bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm
                   transition hover:bg-black/80 disabled:opacity-50'
      >
        <HiDownload className='text-sm' />
        {downloading ? 'Saving…' : 'Download'}
      </button>
    </div>
  );
};


// ─── Main display ──────────────────────────────────────────────────────────────

const MoodboardDisplay = ({
  images,
  moodboard,
  onRegenerate,
  isRegenerating,
}: MoodboardDisplayProps) => {
  const { colorPalette, aesthetics, groqHtml, name } = moodboard;

  const rawColors = [
    ...(colorPalette?.primaryColors || []),
    ...(colorPalette?.dominantColors || []),
  ];

  const allColors = rawColors.filter(
    (color, index, self) =>
      index === self.findIndex((c) => c.hex === color.hex),
  );

  return (
    <div className='flex flex-col gap-4 p-3 lg:p-6'>

      {/* ── Groq HTML Moodboard ──────────────────────────────────────────── */}
      {groqHtml ? (
        <div className='flex flex-col gap-3'>
          {/* Header row with title + regenerate */}
          <div className='flex items-center justify-between'>
            <SectionTitle icon='✨' title='AI Moodboard' />
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                disabled={isRegenerating}
                className='flex items-center gap-1.5 rounded-full border border-brand/30
                           bg-brand/5 px-3 py-1.5 text-xs font-medium text-brand
                           transition hover:bg-brand/10 disabled:cursor-not-allowed
                           disabled:opacity-50'
              >
                <HiRefresh
                  className={`text-sm ${isRegenerating ? 'animate-spin' : ''}`}
                />
                {isRegenerating ? 'Regenerating…' : 'Regenerate'}
              </button>
            )}
          </div>

          <GroqMoodboardFrame html={groqHtml} title={name} />
        </div>
      ) : (
        /* Fallback: old image-grid view if no groq_html ──────────────────── */
        images?.length > 0 && (
          <MoodboardSection>
            <div className='flex items-center justify-between'>
              <SectionTitle
                icon='📸'
                title={`Visual Inspiration (${images.length})`}
              />
              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  disabled={isRegenerating}
                  className='flex items-center gap-1.5 rounded-full border border-brand/30
                             bg-brand/5 px-3 py-1.5 text-xs font-medium text-brand
                             transition hover:bg-brand/10 disabled:opacity-50'
                >
                  <HiRefresh
                    className={`text-sm ${isRegenerating ? 'animate-spin' : ''}`}
                  />
                  {isRegenerating ? 'Regenerating…' : 'Regenerate'}
                </button>
              )}
            </div>
          </MoodboardSection>
        )
      )}

      {/* ── Colour Palette ──────────────────────────────────────────────── */}
      {allColors.length > 0 && (
        <MoodboardSection>
          <SectionTitle icon='🎨' title='Color Palette' />
          <div className='flex flex-wrap gap-3'>
            {allColors.slice(0, 8).map((color) => (
              <ColorChip key={color.name} color={color} />
            ))}
          </div>
        </MoodboardSection>
      )}

      {/* ── Aesthetic Overview ───────────────────────────────────────────── */}
      {aesthetics && (
        <MoodboardSection last>
          <SectionTitle icon='💫' title='Aesthetic Overview' />
          <div className='border-brand/20 bg-canvas text-ink rounded-xl border p-6 text-sm leading-relaxed shadow-sm'>
            <p className='font-medium opacity-90'>{aesthetics}</p>
          </div>
        </MoodboardSection>
      )}
    </div>
  );
};

export default MoodboardDisplay;