/**
 * Moodboard.tsx — v13 PINTEREST ARTISAN RENDERER
 *
 * New in v13:
 *  - ClipShape rendering   — circle, diagonal_tl/tr, arch, hexagon, torn clips via CSS clip-path + SVG mask
 *  - ImageTreatment        — desaturate, warm_tint, cool_tint, vignette, dark_overlay via CSS filter + overlay
 *  - RibbonElements        — full-width editorial ribbon bands with text
 *  - ScrapbookStickers     — SVG sticker shapes (star, cross, diamond, dots_cluster, arrow)
 *  - InkSplashes           — organic blob shapes for texture
 *  - GridAccent            — typographic rule + caption element (magazine style)
 *  - All v12 elements      — ThemeBannerLayer, PhotoLabelsLayer, QuoteOverlaysLayer, HexSwatchBlock,
 *                            ConnectorLinesLayer, TornNotesLayer, GapFillerLayer, BotanicalsLayer
 */

import {
  useState, useMemo, useRef, useEffect, useCallback,
} from 'react';

const MOODBOARD_FIXED_WIDTH = 640;
import { RiSparklingFill } from 'react-icons/ri';
import { TbWand, TbMaximize, TbX } from 'react-icons/tb';

import FashionLoader from '@components/FashionLoader';
import SidebarMenuButton from '@components/sidebar/SidebarMenuButton';
import { useGenerateMoodboard } from '@network/hooks/useGenerateMoodboard';
import useConversationsList from '@network/hooks/useConversationsList';
import useCollectionList from '@network/hooks/useCollectionList';
import type { Color } from '@ts/Moodboard';

// ─── Constants ────────────────────────────────────────────────────────────────

type ReferenceType = 'CONVERSATION' | 'COLLECTION';
const MB_W = 1000;
const MB_H = 1350;

// Inject global CSS once
const ANIM_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Serif+Display:ital@0;1&family=Fraunces:ital,wght@0,300;0,400;1,300&family=Lora:ital,wght@0,400;1,400&family=DM+Sans:wght@300;400;500&family=Outfit:wght@300;400;500&family=Jost:wght@300;400&family=Raleway:wght@300;400&family=Caveat:wght@500;600;700&display=swap');

@keyframes mb-fadein {
  from { opacity:0; transform: translateY(14px) scale(0.975); }
  to   { opacity:1; transform: translateY(0) scale(1); }
}
@keyframes mb-shimmer {
  0%   { background-position: -700px 0; }
  100% { background-position:  700px 0; }
}
@keyframes mb-floatin {
  from { opacity:0; transform: scale(0.88) rotate(var(--r,0deg)); }
  to   { opacity:1; transform: scale(1) rotate(var(--r,0deg)); }
}
.mb-card-animate {
  animation: mb-fadein 0.52s cubic-bezier(.22,.68,0,1.15) both;
}
.mb-sticker-animate {
  animation: mb-floatin 0.6s cubic-bezier(.22,.68,0,1.3) both;
}
.mb-shimmer-block {
  background: linear-gradient(90deg, #f0ece6 25%, #e8e2da 50%, #f0ece6 75%);
  background-size: 700px 100%;
  animation: mb-shimmer 1.5s infinite linear;
  border-radius: 12px;
}
.mb-pin:hover .mb-pin-img {
  transform: scale(1.045);
}
.mb-pin-img {
  transition: transform 0.45s cubic-bezier(.22,.68,0,1.15);
}
.mb-swatch:hover {
  transform: translateY(-3px) scale(1.06);
}
.mb-swatch {
  transition: transform 0.28s ease;
}
.mb-label-tag {
  font-family: 'DM Sans', sans-serif;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 3px;
  display: inline-block;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.mb-ribbon {
  overflow: hidden;
  white-space: nowrap;
}
`;

function injectStyles() {
  if (document.getElementById('mb-styles-v13')) return;
  const el = document.createElement('style');
  el.id = 'mb-styles-v13';
  el.textContent = ANIM_CSS;
  document.head.appendChild(el);
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface CardSpec {
  id:number; x:number; y:number; w:number; h:number; r:number; z:number;
  style:string;
  clip_shape?: string;   // "rect"|"circle"|"diagonal_tl"|"diagonal_tr"|"arch"|"hexagon"|"torn"
  treatment?:  string;   // "normal"|"desaturate"|"warm_tint"|"cool_tint"|"dark_overlay"|"vignette"
}
interface Blob      { x:number; y:number; w:number; h:number; color:string; opacity:number; rotation:number; }
interface TapePiece { x:number; y:number; w:number; rotation:number; }
interface GapFiller { type:string; x:number; y:number; w?:number; h?:number; color?:string; colors?:string[]; opacity?:number; r?:number; text?:string; size?:number; shape?:string; }

interface ThemeBanner {
  text:string; x:number; y:number; font:string; size:number;
  color:string; bg:string; opacity:number; r:number; style:string;
}
interface PhotoLabel {
  text:string; card_id:number; offset_x:number; offset_y:number;
  color:string; bg:string;
}
interface QuoteOverlay {
  text:string; x:number; y:number; size:number;
  color:string; opacity:number; r:number; on_card_id?:number;
}
interface HexSwatch  { hex:string; name:string; }
interface HexSwatches{ x:number; y:number; swatches:HexSwatch[]; }
interface ConnectorLine { x1:number; y1:number; x2:number; y2:number; color:string; opacity:number; dashed:boolean; }
interface TornNote   { text:string; x:number; y:number; w:number; color:string; bg:string; r:number; }

// v13 new types
interface RibbonElement {
  text:string; x:number; y:number; w:number; h:number;
  color:string; bg:string; opacity:number; r:number;
  font_size:number; letter_spacing:number;
}
interface ScrapbookSticker {
  type:string; x:number; y:number; size:number;
  color:string; opacity:number; r:number;
}
interface InkSplash {
  x:number; y:number; w:number; h:number;
  color:string; opacity:number; r:number;
}
interface GridAccent {
  x:number; y:number; w:number; text:string;
  color:string; opacity:number;
}
interface TextBlock {
  text:string; x:number; y:number; w:number; h:number;
  color:string; bg:string; text_style:string; font_size:number;
}
interface SwatchDots {
  x:number; y:number; dot_size:number; colors:string[];
}
interface DecorativeCell {
  type:string; x:number; y:number; w:number; h:number;
  color:string; opacity:number;
}

interface Design {
  title: string;
  derived_theme?: string;
  image_urls: string[];
  canvas: { w:number; h:number };
  theme: {
    name:string; bg_gradient:string; accent:string; accent2:string;
    text_color:string; is_dark:boolean; font_title:string; font_body:string;
    title_size:number; subtitle:string; quote:string; keyword_pills:string[];
    vignette_opacity:number; grain:boolean;
  };
  cards: CardSpec[];
  gap_fillers: GapFiller[];
  theme_banner?: ThemeBanner;
  photo_labels?: PhotoLabel[];
  quote_overlays?: QuoteOverlay[];
  hex_swatches?: HexSwatches;
  connector_lines?: ConnectorLine[];
  torn_notes?: TornNote[];
  // v13 new
  ribbon_elements?: RibbonElement[];
  scrapbook_stickers?: ScrapbookSticker[];
  ink_splashes?: InkSplash[];
  grid_accent?: GridAccent;
  text_blocks?: TextBlock[];
  swatch_dots?: SwatchDots;
  decorative_cells?: DecorativeCell[];
  decorations: {
    brushstroke: { x:number; y:number; w:number; color:string };
    watercolor_blobs: Blob[];
    tape_pieces: TapePiece[];
    frame: boolean;
  };
}

function parseDesign(groqHtml: string|null): Design|null {
  if (!groqHtml) return null;
  try {
    const d = JSON.parse(groqHtml);
    if (d?.theme && Array.isArray(d?.cards)) return d as Design;
  } catch {}
  return null;
}

// ─── Clip Shape CSS ───────────────────────────────────────────────────────────

function getClipPath(shape: string | undefined): string | undefined {
  switch (shape) {
    case 'circle':
      return 'circle(50% at 50% 50%)';
    case 'diagonal_tl':
      // Top-left corner clipped diagonally — right-leaning slash from left
      return `polygon(0 18%, 100% 0, 100% 100%, 0 100%)`;
    case 'diagonal_tr':
      // Top-right corner clipped diagonally — left-leaning slash from right
      return `polygon(0 0, 100% 18%, 100% 100%, 0 100%)`;
    case 'arch':
      // Arch/round top — uses border-radius trick; return undefined, handled inline
      return undefined;
    case 'hexagon':
      return `polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)`;
    case 'torn':
      // Torn paper bottom edge — jagged polygon at bottom
      return `polygon(0 0, 100% 0, 100% 88%, 94% 92%, 88% 86%, 80% 94%, 72% 88%, 64% 96%, 55% 89%, 46% 95%, 38% 88%, 28% 93%, 20% 87%, 10% 94%, 4% 88%, 0 92%)`;
    case 'rect':
    default:
      return undefined;
  }
}

function getCardBorderRadius(shape: string | undefined): string {
  if (shape === 'arch') return '50% 50% 4px 4px / 40% 40% 4px 4px';
  if (shape === 'circle') return '50%';
  return '3px';
}

// ─── Image Treatment CSS ──────────────────────────────────────────────────────

function getTreatmentFilter(treatment: string | undefined): string {
  switch (treatment) {
    case 'desaturate':   return 'saturate(0.15) brightness(1.04)';
    case 'warm_tint':    return 'sepia(0.28) saturate(1.1) brightness(1.02)';
    case 'cool_tint':    return 'hue-rotate(20deg) saturate(0.85) brightness(0.98)';
    case 'vignette':     return 'brightness(0.9) contrast(1.08)';
    case 'dark_overlay': return 'brightness(0.72) contrast(1.12)';
    case 'normal':
    default:             return 'none';
  }
}

// Treatment overlay color (rendered as an absolute div on top of the image)
function getTreatmentOverlay(treatment: string | undefined): string | null {
  switch (treatment) {
    case 'warm_tint':    return 'rgba(200,120,40,0.10)';
    case 'cool_tint':    return 'rgba(60,100,200,0.10)';
    case 'vignette':     return 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.45) 100%)';
    default:             return null;
  }
}

// ─── Gap Fillers ──────────────────────────────────────────────────────────────

const GapFillerLayer = ({ fillers, accent }: { fillers: GapFiller[]; accent: string }) => (
  <>
    {fillers.map((f, i) => {
      if (f.type === 'colour_block') return (
        <div key={i} style={{ position:'absolute', left:`${f.x}px`, top:`${f.y}px`, width:`${f.w||200}px`, height:`${f.h||200}px`, background:f.color, opacity:f.opacity, transform:`rotate(${f.r||0}deg)`, zIndex:5, pointerEvents:'none' }} />
      );
      if (f.type === 'text_stamp') return (
        <div key={i} style={{ position:'absolute', left:`${f.x}px`, top:`${f.y}px`, zIndex:6, pointerEvents:'none', fontFamily:"'Cormorant Garamond', serif", fontSize:`${f.size||80}px`, fontWeight:300, color:f.color, opacity:f.opacity, transform:`rotate(${f.r||0}deg)`, letterSpacing:'10px', userSelect:'none', whiteSpace:'nowrap', fontStyle:'italic' }}>
          {f.text||'MOOD'}
        </div>
      );
      if (f.type === 'dot_grid') {
        const cols = Math.floor((f.w||200)/22), rows = Math.floor((f.h||200)/22);
        return (
          <div key={i} style={{ position:'absolute', left:`${f.x}px`, top:`${f.y}px`, width:`${f.w||200}px`, height:`${f.h||200}px`, zIndex:5, pointerEvents:'none', overflow:'hidden' }}>
            <svg width="100%" height="100%">
              {Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>(<circle key={`${r}-${c}`} cx={11+c*22} cy={11+r*22} r="2" fill={f.color} opacity={f.opacity}/>)))}
            </svg>
          </div>
        );
      }
      if (f.type === 'geo_shape') {
        const s = f.size||160;
        if (f.shape==='circle') return (<div key={i} style={{ position:'absolute', left:`${f.x-s/2}px`, top:`${f.y-s/2}px`, width:`${s}px`, height:`${s}px`, borderRadius:'50%', zIndex:5, pointerEvents:'none', background:`radial-gradient(circle,${f.color} 0%,transparent 70%)`, opacity:f.opacity }}/>);
        return (<svg key={i} style={{position:'absolute',left:`${f.x}px`,top:`${f.y}px`,zIndex:5,pointerEvents:'none'}} width={s} height={s}><polygon points={`${s/2},10 ${s-10},${s-10} 10,${s-10}`} fill="none" stroke={f.color} strokeWidth="1.2" opacity={f.opacity}/></svg>);
      }
      if (f.type === 'stripe_band') return (<div key={i} style={{position:'absolute',left:`${f.x}px`,top:`${f.y}px`,width:`${f.w||60}px`,height:`${f.h||400}px`,zIndex:5,pointerEvents:'none',overflow:'hidden',opacity:f.opacity}}><svg width="100%" height="100%">{Array.from({length:40},(_,k)=>(<line key={k} x1={0} y1={k*20} x2={f.w||60} y2={k*20+20} stroke={f.color} strokeWidth="7" opacity="0.5"/>))}</svg></div>);
      if (f.type === 'handwritten') return (<div key={i} style={{position:'absolute',left:`${f.x}px`,top:`${f.y}px`,zIndex:6,pointerEvents:'none',fontFamily:"'Caveat',cursive",fontSize:`${f.size||22}px`,fontWeight:500,color:f.color||accent,opacity:f.opacity||0.45,transform:`rotate(${f.r||0}deg)`,whiteSpace:'nowrap',userSelect:'none'}}>{f.text||''}</div>);
      if (f.type === 'color_swatch_row') {
        const swatches=f.colors||[accent], sz=f.size||26;
        return (<div key={i} style={{position:'absolute',left:`${f.x}px`,top:`${f.y}px`,zIndex:44,pointerEvents:'none',display:'flex',alignItems:'center',gap:'6px'}}>{swatches.map((c,si)=>(<div key={si} style={{width:`${sz}px`,height:`${sz}px`,borderRadius:'50%',background:c,boxShadow:'0 2px 8px rgba(0,0,0,0.28)',border:'1.5px solid rgba(255,255,255,0.28)',flexShrink:0}}/>))}</div>);
      }
      if (f.type === 'deco_line') return (<div key={i} style={{position:'absolute',left:`${f.x}px`,top:`${f.y}px`,width:`${f.w||200}px`,height:'1px',background:f.color||accent,opacity:f.opacity||0.25,transform:`rotate(${f.r||0}deg)`,zIndex:6,pointerEvents:'none'}}/>);
      return null;
    })}
  </>
);

// ─── Theme Banner ─────────────────────────────────────────────────────────────

const ThemeBannerLayer = ({ banner, fontBody }: { banner: ThemeBanner; fontBody: string }) => {
  if (!banner?.text) return null;
  const isLabelBox = banner.style === 'label_box' || banner.style !== 'raw_text';
  const isStamp    = banner.style === 'stamp';
  const isRibbon   = banner.style === 'ribbon_tag';

  return (
    <div style={{
      position:'absolute', left:`${banner.x}px`, top:`${banner.y}px`,
      zIndex:40, pointerEvents:'none',
      transform:`rotate(${banner.r||0}deg)`,
      opacity: banner.opacity ?? 1,
    }}>
      <div style={{
        padding: isLabelBox ? '6px 16px' : isRibbon ? '5px 24px' : '0',
        background: isLabelBox || isRibbon ? banner.bg : 'transparent',
        border: isStamp ? `1.5px solid ${banner.color}` : 'none',
        borderRadius: isRibbon ? '2px' : '3px',
        boxShadow: isLabelBox ? '0 3px 12px rgba(0,0,0,0.14)' : isRibbon ? '0 2px 16px rgba(0,0,0,0.20)' : 'none',
        display: 'inline-block',
      }}>
        <div style={{
          fontFamily: banner.font==='serif' ? "'Cormorant Garamond', serif" : `'${fontBody}', sans-serif`,
          fontSize:`${banner.size||20}px`,
          fontWeight: banner.font==='serif' ? 400 : 600,
          color: banner.color,
          letterSpacing: banner.font==='serif' ? '3px' : '2.5px',
          textTransform:'uppercase',
          whiteSpace:'nowrap',
          lineHeight:1.2,
        }}>
          {banner.text}
        </div>
      </div>
    </div>
  );
};

// ─── Photo Labels ─────────────────────────────────────────────────────────────

const PhotoLabelsLayer = ({ labels, cards }: { labels: PhotoLabel[]; cards: CardSpec[] }) => {
  if (!labels?.length) return null;
  return (
    <>
      {labels.map((lbl, i) => {
        const card = cards.find(c => c.id === lbl.card_id);
        if (!card) return null;
        const lx = card.x + (lbl.offset_x ?? 10);
        const ly = card.y + card.h + (lbl.offset_y ?? 12);
        return (
          <div key={i} style={{
            position:'absolute', left:`${lx}px`, top:`${ly}px`,
            zIndex:45, pointerEvents:'none',
            transform:`rotate(${card.r * 0.5}deg)`,
          }}>
            <span className="mb-label-tag" style={{ color:lbl.color, background:lbl.bg }}>
              {lbl.text}
            </span>
          </div>
        );
      })}
    </>
  );
};

// ─── Quote Overlays ───────────────────────────────────────────────────────────

const QuoteOverlaysLayer = ({ quotes }: { quotes: QuoteOverlay[] }) => {
  if (!quotes?.length) return null;
  return (
    <>
      {quotes.map((q, i) => (
        <div key={i} style={{
          position:'absolute', left:`${q.x}px`, top:`${q.y}px`,
          zIndex:38, pointerEvents:'none',
          fontFamily:"'Caveat', cursive",
          fontSize:`${q.size||22}px`, fontWeight:600,
          color:q.color, opacity:q.opacity,
          transform:`rotate(${q.r||0}deg)`,
          whiteSpace:'pre-line', userSelect:'none',
          lineHeight:1.35,
          textShadow: q.color==='#ffffff'||q.color==='#fff'
            ? '0 1px 8px rgba(0,0,0,0.55)'
            : '0 1px 6px rgba(255,255,255,0.35)',
        }}>
          {q.text}
        </div>
      ))}
    </>
  );
};

// ─── Hex Swatches Block ───────────────────────────────────────────────────────

const HexSwatchBlock = ({ swatches, fontBody }: { swatches: HexSwatches; fontBody: string }) => {
  if (!swatches?.swatches?.length) return null;
  return (
    <div style={{
      position:'absolute', left:`${swatches.x}px`, top:`${swatches.y}px`,
      zIndex:43, pointerEvents:'none',
      display:'flex', gap:'8px', alignItems:'flex-start',
    }}>
      {swatches.swatches.map((s, i) => (
        <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'5px' }}>
          <div className="mb-swatch" style={{
            width:'48px', height:'48px',
            background:s.hex,
            borderRadius:'3px',
            boxShadow:'0 3px 10px rgba(0,0,0,0.18)',
            border:'0.8px solid rgba(0,0,0,0.08)',
          }}/>
          <span style={{
            fontFamily:`'${fontBody}',sans-serif`,
            fontSize:'8px', fontWeight:400,
            letterSpacing:'1.2px', textTransform:'uppercase',
            color:s.hex, opacity:0.85,
            whiteSpace:'nowrap',
            textShadow:'0 1px 4px rgba(0,0,0,0.3)',
          }}>{s.name}</span>
          <span style={{
            fontFamily:"'DM Sans',sans-serif",
            fontSize:'7px', fontWeight:300,
            letterSpacing:'0.5px',
            color:s.hex, opacity:0.6,
          }}>{s.hex}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Connector Lines ──────────────────────────────────────────────────────────

const ConnectorLinesLayer = ({ lines }: { lines: ConnectorLine[] }) => {
  if (!lines?.length) return null;
  return (
    <svg style={{position:'absolute',left:0,top:0,zIndex:9,pointerEvents:'none'}} width={MB_W} height={MB_H}>
      {lines.map((l, i) => (
        <line key={i}
          x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
          stroke={l.color} strokeWidth="1"
          strokeOpacity={l.opacity}
          strokeDasharray={l.dashed ? '5,5' : undefined}
        />
      ))}
    </svg>
  );
};

// ─── Torn Notes ───────────────────────────────────────────────────────────────

const TornNotesLayer = ({ notes, fontBody }: { notes: TornNote[]; fontBody: string }) => {
  if (!notes?.length) return null;
  return (
    <>
      {notes.map((n, i) => (
        <div key={i} style={{
          position:'absolute', left:`${n.x}px`, top:`${n.y}px`,
          width:`${n.w}px`,
          zIndex:44, pointerEvents:'none',
          background:n.bg,
          padding:'10px 12px',
          borderRadius:'2px',
          transform:`rotate(${n.r||0}deg)`,
          boxShadow:'0 3px 12px rgba(0,0,0,0.16)',
        }}>
          <p style={{
            fontFamily:`'${fontBody}',sans-serif`,
            fontSize:'9px', fontWeight:500,
            letterSpacing:'2px', textTransform:'uppercase',
            color:n.color, margin:0, lineHeight:1.5,
            whiteSpace:'pre-line',
          }}>
            {n.text}
          </p>
        </div>
      ))}
    </>
  );
};

// ─── Ribbon Elements (v13) ────────────────────────────────────────────────────

const RibbonElementsLayer = ({ ribbons, fontBody }: { ribbons: RibbonElement[]; fontBody: string }) => {
  if (!ribbons?.length) return null;
  return (
    <>
      {ribbons.map((rb, i) => (
        <div key={i} style={{
          position:'absolute', left:`${rb.x}px`, top:`${rb.y}px`,
          width:`${rb.w}px`, height:`${rb.h || 34}px`,
          zIndex:36, pointerEvents:'none',
          background:rb.bg,
          opacity:rb.opacity ?? 0.88,
          transform:`rotate(${rb.r || 0}deg)`,
          display:'flex', alignItems:'center', paddingLeft:'20px', paddingRight:'20px',
          boxShadow:'0 2px 14px rgba(0,0,0,0.22)',
          overflow:'hidden',
        }}>
          {/* Left bracket mark */}
          <span style={{
            fontFamily:`'${fontBody}', sans-serif`,
            fontSize:`${rb.font_size || 10}px`,
            fontWeight:500,
            color:rb.color,
            letterSpacing:`${rb.letter_spacing || 6}px`,
            textTransform:'uppercase',
            whiteSpace:'nowrap',
            userSelect:'none',
          }}>
            {rb.text}
          </span>
          {/* Decorative right side fill */}
          <div style={{
            flex:1, height:'1px', background:rb.color,
            marginLeft:'16px', opacity:0.35,
          }}/>
        </div>
      ))}
    </>
  );
};

// ─── Scrapbook Stickers (v13) ─────────────────────────────────────────────────

const ScrapbookStickersLayer = ({ stickers }: { stickers: ScrapbookSticker[] }) => {
  if (!stickers?.length) return null;
  return (
    <>
      {stickers.map((s, i) => {
        const sz = s.size || 16;
        const h = sz, w = sz;
        let svgContent: React.ReactNode = null;

        if (s.type === 'star') {
          // 5-point star
          const pts = Array.from({length:5},(_,k) => {
            const angle = (k * 72 - 90) * Math.PI / 180;
            const aInner = ((k * 72 + 36) - 90) * Math.PI / 180;
            const ox = sz/2 + (sz/2)*Math.cos(angle);
            const oy = sz/2 + (sz/2)*Math.sin(angle);
            const ix = sz/2 + (sz/4)*Math.cos(aInner);
            const iy = sz/2 + (sz/4)*Math.sin(aInner);
            return `${ox},${oy} ${ix},${iy}`;
          }).join(' ');
          svgContent = <polygon points={pts} fill={s.color} opacity={s.opacity}/>;
        } else if (s.type === 'cross') {
          const t = sz * 0.3;
          svgContent = (
            <g fill={s.color} opacity={s.opacity}>
              <rect x={(sz-t)/2} y={0} width={t} height={sz} rx="1.5"/>
              <rect x={0} y={(sz-t)/2} width={sz} height={t} rx="1.5"/>
            </g>
          );
        } else if (s.type === 'diamond') {
          svgContent = <polygon points={`${sz/2},0 ${sz},${sz/2} ${sz/2},${sz} 0,${sz/2}`} fill={s.color} opacity={s.opacity}/>;
        } else if (s.type === 'dots_cluster') {
          svgContent = (
            <g fill={s.color} opacity={s.opacity}>
              <circle cx={sz/2} cy={sz/2} r={sz*0.2}/>
              <circle cx={sz*0.2} cy={sz*0.2} r={sz*0.12}/>
              <circle cx={sz*0.8} cy={sz*0.2} r={sz*0.10}/>
              <circle cx={sz*0.2} cy={sz*0.8} r={sz*0.10}/>
              <circle cx={sz*0.8} cy={sz*0.8} r={sz*0.12}/>
            </g>
          );
        } else if (s.type === 'arrow') {
          svgContent = (
            <g stroke={s.color} strokeWidth="2" fill="none" opacity={s.opacity} strokeLinecap="round">
              <line x1={2} y1={sz/2} x2={sz-2} y2={sz/2}/>
              <polyline points={`${sz*0.55},${sz*0.2} ${sz-2},${sz/2} ${sz*0.55},${sz*0.8}`}/>
            </g>
          );
        } else {
          svgContent = <circle cx={sz/2} cy={sz/2} r={sz*0.4} fill={s.color} opacity={s.opacity}/>;
        }

        return (
          <div key={i} className="mb-sticker-animate" style={{
            position:'absolute', left:`${s.x - sz/2}px`, top:`${s.y - sz/2}px`,
            zIndex:48, pointerEvents:'none',
            transform:`rotate(${s.r || 0}deg)`,
            animationDelay:`${i * 0.08 + 0.4}s`,
          }}>
            <svg width={w} height={h} viewBox={`0 0 ${sz} ${sz}`}>
              {svgContent}
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ─── Ink Splashes (v13) ───────────────────────────────────────────────────────

const InkSplashesLayer = ({ splashes }: { splashes: InkSplash[] }) => {
  if (!splashes?.length) return null;
  return (
    <>
      {splashes.map((sp, i) => (
        <div key={i} style={{
          position:'absolute', left:`${sp.x}px`, top:`${sp.y}px`,
          width:`${sp.w}px`, height:`${sp.h}px`,
          zIndex:4, pointerEvents:'none',
          transform:`rotate(${sp.r || 0}deg)`,
          // Organic blob shape via border-radius
          borderRadius:'62% 38% 54% 46% / 44% 52% 48% 56%',
          background:`radial-gradient(ellipse at 40% 38%, ${sp.color} 0%, transparent 72%)`,
          opacity:sp.opacity,
        }}/>
      ))}
    </>
  );
};

// ─── Grid Accent (v13) ────────────────────────────────────────────────────────

const GridAccentLayer = ({ accent, fontBody }: { accent: GridAccent; fontBody: string }) => {
  if (!accent?.text) return null;
  return (
    <div style={{
      position:'absolute', left:`${accent.x}px`, top:`${accent.y}px`,
      width:`${accent.w}px`,
      zIndex:37, pointerEvents:'none',
      opacity:accent.opacity ?? 0.6,
    }}>
      {/* Rule line */}
      <div style={{
        width:'100%', height:'0.8px',
        background:accent.color,
        marginBottom:'6px',
      }}/>
      {/* Caption */}
      <div style={{
        fontFamily:`'${fontBody}', sans-serif`,
        fontSize:'8px', fontWeight:500,
        letterSpacing:'4px', textTransform:'uppercase',
        color:accent.color,
        userSelect:'none',
      }}>
        {accent.text}
      </div>
    </div>
  );
};

// ─── Text Blocks (v17) ───────────────────────────────────────────────────────

const TextBlocksLayer = ({ blocks, fontTitle, fontBody }: { blocks: TextBlock[]; fontTitle: string; fontBody: string }) => {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((b, i) => {
        let fontFamily: string, fontWeight: number|string, fontStyle = 'normal', letterSpacing = '0px', textTransform: any = 'none';
        switch (b.text_style) {
          case 'italic_serif': fontFamily=`'${fontTitle}',serif`; fontWeight=300; fontStyle='italic'; break;
          case 'caps_small': fontFamily=`'${fontBody}',sans-serif`; fontWeight=500; letterSpacing='4px'; textTransform='uppercase'; break;
          case 'script': fontFamily="'Caveat',cursive"; fontWeight=600; break;
          default: fontFamily=`'${fontBody}',sans-serif`; fontWeight=700; letterSpacing='3px'; textTransform='uppercase'; break;
        }
        return (
          <div key={i} className="mb-card-animate" style={{
            position:'absolute', left:`${b.x}px`, top:`${b.y}px`,
            width:`${b.w}px`, height:`${b.h}px`, zIndex:15,
            display:'flex', alignItems:'center', justifyContent:'center',
            background:b.bg||'transparent', animationDelay:`${i*0.08+0.3}s`, overflow:'hidden',
          }}>
            <div style={{fontFamily,fontWeight,fontStyle,letterSpacing,textTransform,
              fontSize:`${b.font_size||32}px`, color:b.color, textAlign:'center',
              lineHeight:1.15, whiteSpace:'pre-line', padding:'12px', userSelect:'none'}}>
              {b.text}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ─── Swatch Dots (v17) ──────────────────────────────────────────────────────

const SwatchDotsLayer = ({ dots }: { dots: SwatchDots|null|undefined }) => {
  if (!dots?.colors?.length) return null;
  const sz = dots.dot_size||26, gap = sz*0.5;
  return (
    <div className="mb-card-animate" style={{
      position:'absolute', left:`${dots.x}px`, top:`${dots.y}px`,
      zIndex:16, display:'flex', gap:`${gap}px`, alignItems:'center', animationDelay:'0.5s',
    }}>
      {dots.colors.map((c,i) => (
        <div key={i} className="mb-swatch" style={{
          width:`${sz}px`, height:`${sz}px`, borderRadius:'50%', background:c,
          boxShadow:'0 2px 8px rgba(0,0,0,0.12)', border:'2.5px solid rgba(255,255,255,0.7)',
        }}/>
      ))}
    </div>
  );
};

// ─── Decorative Cells (v17) ─────────────────────────────────────────────────

const DecorativeCellsLayer = ({ cells }: { cells: DecorativeCell[] }) => {
  if (!cells?.length) return null;
  return (
    <>
      {cells.map((cell, i) => {
        if (cell.type === 'color_fill') return (
          <div key={i} className="mb-card-animate" style={{
            position:'absolute', left:`${cell.x}px`, top:`${cell.y}px`,
            width:`${cell.w}px`, height:`${cell.h}px`,
            background:cell.color, opacity:cell.opacity, zIndex:6, animationDelay:`${i*0.1+0.4}s`,
          }}/>
        );
        const isSvg = ['leaf_illustration','botanical','geometric_triangles'].includes(cell.type);
        if (!isSvg) return null;
        let svgInner: React.ReactNode = null;
        if (cell.type === 'leaf_illustration') svgInner = (
          <g stroke={cell.color} fill="none" strokeWidth="1.5" opacity={cell.opacity} strokeLinecap="round">
            <path d="M50,130 C50,90 50,50 50,15" strokeWidth="1.8"/>
            <path d="M50,30 C35,20 20,25 18,40 C16,55 35,50 50,40"/>
            <path d="M50,50 C65,40 80,45 82,58 C84,72 65,68 50,58"/>
            <path d="M50,70 C35,60 22,65 20,78 C18,90 35,86 50,76"/>
            <path d="M50,90 C65,80 78,85 80,96 C82,108 65,104 50,94"/>
            <circle cx="30" cy="35" r="2" fill={cell.color} opacity={cell.opacity*0.5}/>
            <circle cx="72" cy="52" r="2" fill={cell.color} opacity={cell.opacity*0.5}/>
          </g>
        );
        if (cell.type === 'botanical') svgInner = (
          <g stroke={cell.color} fill="none" strokeWidth="1.2" opacity={cell.opacity} strokeLinecap="round">
            <path d="M20,100 C40,70 60,50 90,25" strokeWidth="1.5"/>
            <ellipse cx="75" cy="35" rx="15" ry="8" transform="rotate(-35,75,35)"/>
            <ellipse cx="55" cy="55" rx="12" ry="7" transform="rotate(-25,55,55)"/>
            <ellipse cx="85" cy="55" rx="10" ry="6" transform="rotate(-40,85,55)"/>
            <circle cx="95" cy="22" r="3" fill={cell.color} opacity={cell.opacity*0.4}/>
          </g>
        );
        if (cell.type === 'geometric_triangles') svgInner = (
          <g opacity={cell.opacity}>
            <polygon points="50,10 85,80 15,80" fill="none" stroke={cell.color} strokeWidth="1.5"/>
            <polygon points="50,25 72,65 28,65" fill={cell.color} opacity={0.15}/>
            <polygon points="65,50 90,90 40,90" fill="none" stroke={cell.color} strokeWidth="1" opacity={0.5}/>
          </g>
        );
        const vb = cell.type==='leaf_illustration'?'0 0 100 140':'0 0 100 100';
        const sw = Math.min(cell.w*0.55,80), sh = Math.min(cell.h*0.65,110);
        return (
          <div key={i} className="mb-card-animate" style={{
            position:'absolute', left:`${cell.x}px`, top:`${cell.y}px`,
            width:`${cell.w}px`, height:`${cell.h}px`, zIndex:8,
            display:'flex', alignItems:'center', justifyContent:'center',
            animationDelay:`${i*0.1+0.4}s`,
          }}>
            <svg viewBox={vb} width={sw} height={sh}>{svgInner}</svg>
          </div>
        );
      })}
    </>
  );
};

// ─── Botanicals ───────────────────────────────────────────────────────────────

const BotanicalsLayer = ({ accent }: { accent: string }) => (
  <>
    <svg style={{position:'absolute',right:0,top:0,zIndex:7,pointerEvents:'none'}} width="250" height="330">
      <g opacity="0.28" stroke={accent} fill="none" strokeLinecap="round">
        <path d="M245,5 C220,52 192,82 166,130" strokeWidth="1.4"/>
        <path d="M222,0 C200,50 176,78 150,122" strokeWidth="1.0"/>
        <path d="M166,130 C152,104 130,96 112,110" strokeWidth="1.1"/>
        <ellipse cx="109" cy="113" rx="21" ry="10" transform="rotate(-36,109,113)" strokeWidth="1.0"/>
        <path d="M150,122 C136,96 116,90 100,104" strokeWidth="1.0"/>
        <ellipse cx="97" cy="106" rx="18" ry="9" transform="rotate(-28,97,106)" strokeWidth="1.0"/>
        <circle cx="103" cy="76" r="4" fill={accent} opacity="0.20"/>
        <circle cx="123" cy="60" r="3" fill={accent} opacity="0.16"/>
      </g>
    </svg>
    <svg style={{position:'absolute',left:0,bottom:0,zIndex:7,pointerEvents:'none'}} width="230" height="290">
      <g opacity="0.22" stroke={accent} fill="none" strokeLinecap="round">
        <path d="M5,290 C28,248 55,222 82,180" strokeWidth="1.4"/>
        <path d="M26,282 C54,240 80,215 106,174" strokeWidth="1.0"/>
        <path d="M82,180 C96,202 116,208 130,195" strokeWidth="1.1"/>
        <ellipse cx="133" cy="192" rx="20" ry="10" transform="rotate(30,133,192)" strokeWidth="1.0"/>
        <circle cx="143" cy="162" r="4" fill={accent} opacity="0.18"/>
      </g>
    </svg>
  </>
);

// ─── Full Moodboard Canvas ────────────────────────────────────────────────────

const MoodboardCanvas = ({ design, scale }: { design: Design; scale: number }) => {
  const { theme: t, cards, decorations, gap_fillers, image_urls } = design;
  const acc = t.accent;
  const fontTitle = t.font_title || 'Cormorant Garamond';
  const fontBody  = t.font_body  || 'DM Sans';

  return (
    <div style={{
      position:'relative', width:`${MB_W}px`, height:`${MB_H}px`,
      overflow:'hidden', background:t.bg_gradient,
      transform:`scale(${scale})`, transformOrigin:'top left', flexShrink:0,
    }}>
      {/* Grain overlay */}
      {t.grain && (
        <div style={{position:'absolute',inset:0,zIndex:1,opacity:0.025,pointerEvents:'none',background:[
          'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.6) 2px,rgba(255,255,255,0.6) 3px)',
          'repeating-linear-gradient(90deg,transparent,transparent 2px,rgba(255,255,255,0.6) 2px,rgba(255,255,255,0.6) 3px)',
        ].join(',')}}/>
      )}

      {/* Watercolour blobs */}
      {decorations?.watercolor_blobs?.map((b,i)=>(
        <div key={i} style={{position:'absolute',left:`${b.x}px`,top:`${b.y}px`,width:`${b.w}px`,height:`${b.h}px`,zIndex:2,pointerEvents:'none',borderRadius:'55% 45% 60% 40%',background:`radial-gradient(ellipse,${b.color}${Math.round(b.opacity*255).toString(16).padStart(2,'0')} 0%,transparent 70%)`,transform:`rotate(${b.rotation}deg)`}}/>
      ))}

      {/* Ink splashes (v13) — behind everything */}
      <InkSplashesLayer splashes={design.ink_splashes||[]} />

      {/* Gap fillers */}
      <GapFillerLayer fillers={gap_fillers||[]} accent={acc} />

      {/* Botanicals — only show if no decorative cells from v17 */}
      {(!design.decorative_cells?.length) && <BotanicalsLayer accent={acc} />}
      
      {/* v17: Decorative cells */}
      <DecorativeCellsLayer cells={design.decorative_cells||[]} />
      {/* v17: Text blocks */}
      <TextBlocksLayer blocks={design.text_blocks||[]} fontTitle={fontTitle} fontBody={fontBody} />
      {/* v17: Swatch dots */}
      <SwatchDotsLayer dots={design.swatch_dots} />

      {/* Connector lines (behind cards) */}
      <ConnectorLinesLayer lines={design.connector_lines||[]} />

      {/* Brushstroke */}
      {decorations?.brushstroke && (
        <svg style={{position:'absolute',left:`${decorations.brushstroke.x}px`,top:`${decorations.brushstroke.y}px`,zIndex:8,pointerEvents:'none'}} width={decorations.brushstroke.w} height="88">
          <path d={`M12,52 C${decorations.brushstroke.w*0.22},20 ${decorations.brushstroke.w*0.56},62 ${decorations.brushstroke.w-12},40`} stroke={decorations.brushstroke.color} strokeWidth="24" fill="none" strokeLinecap="round" opacity="0.12"/>
          <path d={`M12,52 C${decorations.brushstroke.w*0.22},20 ${decorations.brushstroke.w*0.56},62 ${decorations.brushstroke.w-12},40`} stroke={decorations.brushstroke.color} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.48"/>
        </svg>
      )}

      {/* Corner frame */}
      {decorations?.frame && (
        <svg style={{position:'absolute',inset:0,zIndex:8,pointerEvents:'none'}} width={MB_W} height={MB_H}>
          <rect x="10" y="10" width={MB_W-20} height={MB_H-20} stroke={acc} strokeWidth="0.55" fill="none" opacity="0.18"/>
          <path d={`M 10 56 L 10 10 L 56 10`} stroke={acc} strokeWidth="1.3" fill="none" opacity="0.40"/>
          <path d={`M ${MB_W-56} 10 L ${MB_W-10} 10 L ${MB_W-10} 56`} stroke={acc} strokeWidth="1.3" fill="none" opacity="0.40"/>
          <path d={`M 10 ${MB_H-56} L 10 ${MB_H-10} L 56 ${MB_H-10}`} stroke={acc} strokeWidth="1.3" fill="none" opacity="0.40"/>
          <path d={`M ${MB_W-56} ${MB_H-10} L ${MB_W-10} ${MB_H-10} L ${MB_W-10} ${MB_H-56}`} stroke={acc} strokeWidth="1.3" fill="none" opacity="0.40"/>
        </svg>
      )}

      {/* ── PHOTO CARDS ── */}
      {cards.map((card, idx) => {
        const url = image_urls[card.id];
        if (!url) return null;

        const shadow = `0 ${4+card.z*0.3}px ${16+card.z*0.5}px rgba(0,0,0,${t.is_dark?0.55:0.14}), 0 ${1+card.z*0.1}px ${4+card.z*0.2}px rgba(0,0,0,${t.is_dark?0.35:0.08})`;
        const clipShape = card.clip_shape || 'rect';
        const treatment = card.treatment || 'normal';
        const clipPath = getClipPath(clipShape);
        const borderRadius = getCardBorderRadius(clipShape);
        const imgFilter = getTreatmentFilter(treatment);
        const overlay = getTreatmentOverlay(treatment);

        let wrapStyle: React.CSSProperties = {};
        if (clipShape === 'rect' || clipShape === 'torn') {
          if (card.style==='thin_white') wrapStyle={padding:'8px',background:'rgba(255,253,248,1)',borderRadius:'2px'};
          if (card.style==='thin_dark')  wrapStyle={padding:'7px',background:'rgba(18,14,10,1)',borderRadius:'2px'};
          if (card.style==='polaroid')   wrapStyle={padding:'10px 10px 36px 10px',background:'rgba(255,253,248,1)',borderRadius:'3px'};
        }

        return (
          <div key={card.id} className="mb-card-animate" style={{
            position:'absolute', left:`${card.x}px`, top:`${card.y}px`,
            width:`${card.w}px`, height:`${card.h}px`,
            transform:`rotate(${card.r}deg)`, zIndex:card.z,
            boxShadow:shadow,
            overflow:'hidden',
            borderRadius,
            clipPath,
            animationDelay:`${idx*0.06}s`,
            ...wrapStyle,
          }}>
            <img
              src={url}
              loading="eager"
              className="mb-pin-img"
              style={{
                width:'100%', height:'100%',
                objectFit:'cover', display:'block',
                filter: imgFilter !== 'none' ? imgFilter : undefined,
              }}
              onError={e=>(e.currentTarget.style.display='none')}
            />
            {/* Treatment overlay */}
            {overlay && (
              <div style={{
                position:'absolute', inset:0,
                background: overlay.startsWith('radial') ? overlay : undefined,
                backgroundColor: !overlay.startsWith('radial') ? overlay : undefined,
                pointerEvents:'none',
              }}/>
            )}
            {/* Polaroid caption line */}
            {clipShape==='rect' && card.style==='polaroid' && (
              <div style={{
                position:'absolute', bottom:'6px', left:'9px', right:'9px',
                height:'16px', background:'transparent',
                fontFamily:`'${fontBody}', sans-serif`,
                fontSize:'7px', fontWeight:300, letterSpacing:'2px',
                color:t.is_dark?'#888':'#888', textAlign:'center',
                textTransform:'uppercase',
              }}/>
            )}
          </div>
        );
      })}

      {/* Quote overlays — ON the cards */}
      <QuoteOverlaysLayer quotes={design.quote_overlays||[]} />

      {/* Photo label tags */}
      <PhotoLabelsLayer labels={design.photo_labels||[]} cards={cards} />

      {/* Theme banner — the editorial named theme */}
      <ThemeBannerLayer banner={design.theme_banner!} fontBody={fontBody} />

      {/* Hex swatch block */}
      <HexSwatchBlock swatches={design.hex_swatches!} fontBody={fontBody} />

      {/* Torn sticky notes */}
      <TornNotesLayer notes={design.torn_notes||[]} fontBody={fontBody} />

      {/* Ribbon elements (v13) */}
      <RibbonElementsLayer ribbons={design.ribbon_elements||[]} fontBody={fontBody} />

      {/* Grid accent (v13) */}
      {design.grid_accent && <GridAccentLayer accent={design.grid_accent} fontBody={fontBody} />}

      {/* Scrapbook stickers (v13) — on top of everything except header */}
      <ScrapbookStickersLayer stickers={design.scrapbook_stickers||[]} />

      {/* Tape pieces */}
      {decorations?.tape_pieces?.map((tp,i)=>(
        <div key={i} style={{position:'absolute',left:`${tp.x}px`,top:`${tp.y}px`,width:`${tp.w}px`,height:'8px',zIndex:35,pointerEvents:'none',background:i%2===0?'rgba(255,255,255,0.15)':`${acc}30`,transform:`rotate(${tp.rotation}deg)`,borderRadius:'2px'}}/>
      ))}

      {/* Vignette — very subtle */}
      <div style={{position:'absolute',inset:0,zIndex:36,pointerEvents:'none',background:`radial-gradient(ellipse at 50% 50%,transparent 50%,rgba(0,0,0,${Math.min(t.vignette_opacity, 0.12)}) 100%)`}}/>

      {/* ── HEADER ── */}
      <div style={{position:'absolute',left:0,top:0,right:0,height:'115px',zIndex:42,pointerEvents:'none',background:t.is_dark?'rgba(6,4,2,0.88)':'rgba(255,255,255,0.84)',backdropFilter:'blur(2px)'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,height:'4px',background:`linear-gradient(90deg,${acc},${t.accent2||acc})`}}/>

        {/* Eyebrow / supertitle */}
        <div style={{position:'absolute',top:'18px',left:'28px',display:'flex',alignItems:'center',gap:'8px'}}>
          <div style={{width:'22px',height:'1px',background:acc,opacity:0.6}}/>
          <span style={{fontFamily:`'${fontBody}',sans-serif`,fontSize:'8px',fontWeight:500,letterSpacing:'3.5px',textTransform:'uppercase',color:acc,opacity:0.8}}>
            MOOD BOARD
          </span>
          <div style={{width:'22px',height:'1px',background:acc,opacity:0.6}}/>
        </div>

        {/* Main title */}
        <div style={{
          position:'absolute', top:'32px', left:'28px',
          fontFamily:`'${fontTitle}', serif`,
          fontSize:'44px', fontWeight:300,
          color:t.text_color, fontStyle:'italic',
          letterSpacing:'-0.8px', lineHeight:1.1,
        }}>
          {design.title}
        </div>

        {/* Subtitle */}
        <div style={{position:'absolute',bottom:'14px',left:'30px',display:'flex',alignItems:'center',gap:'10px'}}>
          <span style={{fontFamily:`'${fontBody}',sans-serif`,fontSize:'8px',fontWeight:300,letterSpacing:'2.5px',textTransform:'uppercase',color:t.text_color,opacity:0.5}}>
            {t.subtitle}
          </span>
        </div>

        {/* Keyword pills */}
        {t.keyword_pills?.length > 0 && (
          <div style={{position:'absolute',bottom:'12px',right:'24px',display:'flex',gap:'5px'}}>
            {t.keyword_pills.slice(0,4).map((kw,i)=>(
              <span key={i} style={{fontFamily:`'${fontBody}',sans-serif`,fontSize:'7px',fontWeight:500,letterSpacing:'1.8px',textTransform:'uppercase',padding:'3px 9px',borderRadius:'2px',background:acc,color:t.is_dark?'#0a0806':'#fff',opacity:0.82}}>
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── FOOTER ── */}
      <div style={{position:'absolute',bottom:0,left:0,right:0,height:'50px',zIndex:42,pointerEvents:'none',background:t.is_dark?'rgba(6,4,2,0.80)':'rgba(255,255,255,0.75)',backdropFilter:'blur(2px)',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 28px'}}>
        <span style={{fontFamily:`'${fontBody}',sans-serif`,fontSize:'7px',fontWeight:300,letterSpacing:'3px',textTransform:'uppercase',color:t.text_color,opacity:0.38}}>
          fashboard • ai creative direction
        </span>
        <span style={{fontFamily:`'${fontTitle}',serif`,fontSize:'14px',fontWeight:300,fontStyle:'italic',color:acc,opacity:0.72}}>
          {t.quote}
        </span>
      </div>
    </div>
  );
};

// ─── Scaled Board ─────────────────────────────────────────────────────────────

const ScaledBoard = ({ design, containerWidth }: { design: Design; containerWidth: number }) => {
  const scale = Math.min(1, (containerWidth || 600) / MB_W);
  return (
    <div style={{
      width:`${MB_W * scale}px`,
      height:`${MB_H * scale}px`,
      position:'relative', overflow:'hidden',
      borderRadius:'12px',
      boxShadow:'0 8px 48px rgba(0,0,0,0.18), 0 2px 12px rgba(0,0,0,0.10)',
    }}>
      <MoodboardCanvas design={design} scale={scale}/>
    </div>
  );
};

// ─── Lightbox ─────────────────────────────────────────────────────────────────

const MoodboardLightbox = ({ design, onClose }: { design: Design; onClose: () => void }) => {
  const padding = 40;
  const vw = window.innerWidth - padding * 2;
  const vh = window.innerHeight - padding * 2;
  const scale = Math.min(1, vw / MB_W, vh / MB_H);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div style={{position:'fixed',inset:0,zIndex:9999,background:'rgba(0,0,0,0.92)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{position:'relative',width:`${MB_W*scale}px`,height:`${MB_H*scale}px`,overflow:'hidden',borderRadius:'12px'}}>
        <MoodboardCanvas design={design} scale={scale}/>
      </div>
      <button onClick={onClose} style={{position:'fixed',top:'20px',right:'24px',background:'rgba(255,255,255,0.12)',border:'none',borderRadius:'50%',width:'40px',height:'40px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:'white'}}>
        <TbX style={{width:'18px',height:'18px'}}/>
      </button>
      <div style={{position:'fixed',bottom:'20px',left:'50%',transform:'translateX(-50%)',color:'rgba(255,255,255,0.4)',fontSize:'11px',fontFamily:"'DM Sans',sans-serif",letterSpacing:'2px',textTransform:'uppercase'}}>
        ESC TO CLOSE
      </div>
    </div>
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const MoodboardSkeleton = () => (
  <div style={{width:'100%',aspectRatio:`${MB_W}/${MB_H}`,borderRadius:'12px',overflow:'hidden',position:'relative'}}>
    <div className="mb-shimmer-block" style={{width:'100%',height:'100%'}}/>
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = () => (
  <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'12px',padding:'60px 24px'}}>
    <div style={{width:'56px',height:'56px',borderRadius:'16px',background:'rgba(155,122,80,0.10)',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <RiSparklingFill style={{width:'24px',height:'24px',color:'#9b7a50'}}/>
    </div>
    <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:'20px',fontWeight:300,fontStyle:'italic',color:'#1a1512',margin:0,textAlign:'center'}}>
      Select a conversation or collection
    </p>
    <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:'12px',fontWeight:300,color:'#9c8c78',margin:0,letterSpacing:'0.3px',textAlign:'center'}}>
      AI will craft your editorial moodboard
    </p>
  </div>
);

// ─── Color Palette Strip ──────────────────────────────────────────────────────

const ColorPaletteStrip = ({ colors }: { colors: Color[] }) => (
  <div style={{display:'flex',alignItems:'stretch',gap:'0',borderRadius:'8px',overflow:'hidden',height:'40px',boxShadow:'0 2px 10px rgba(0,0,0,0.10)'}}>
    {colors.slice(0,8).map((c,i)=>(
      <div key={i} style={{flex:1,background:c.hex,transition:'flex 0.3s ease'}}
           title={`${c.hex}${c.name?' — '+c.name:''}`}/>
    ))}
  </div>
);

// ─── Pill ─────────────────────────────────────────────────────────────────────

const Pill = ({ label, variant='light' }: { label: string; variant?: 'light'|'dark' }) => (
  <span style={{
    fontFamily:"'DM Sans',sans-serif", fontSize:'11px', fontWeight:400,
    letterSpacing:'0.5px', padding:'5px 14px', borderRadius:'100px',
    background: variant==='dark' ? '#1a1512' : '#f5f0e8',
    color: variant==='dark' ? '#f0e8d8' : '#6b5d4f',
    border: variant==='dark' ? 'none' : '0.8px solid #e0d8ce',
  }}>
    {label}
  </span>
);

// ─── Pin Grid (fallback when no design JSON) ──────────────────────────────────

const PinGrid = ({ images }: { images: Array<{url:string}> }) => (
  <div style={{columns:'2',columnGap:'10px'}}>
    {images.map((img,i)=>(
      <div key={i} style={{breakInside:'avoid',marginBottom:'10px',borderRadius:'10px',overflow:'hidden'}}>
        <img src={img.url} style={{width:'100%',display:'block',objectFit:'cover'}} loading="eager"/>
      </div>
    ))}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const MoodboardPage = () => {
  useEffect(() => { injectStyles(); }, []);

  const [selectedId, setSelectedId]     = useState<string|null>(null);
  const [refType, setRefType]           = useState<ReferenceType>('CONVERSATION');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [regenCount, setRegenCount]     = useState(0);

  const containerRef  = useRef<HTMLDivElement>(null);

  const { conversations = [] } = useConversationsList();
  const { collections = [] } = useCollectionList();

  const {
    mutate: generateMoodboard,
    data:   moodboard,
    status,
    isPending,
  } = useGenerateMoodboard();

  const images = useMemo(() => (moodboard?.images || []), [moodboard]);
  const allColors = useMemo(() => (moodboard?.moodboard?.colorPalette?.dominantColors || []), [moodboard]);
  const designJson = moodboard?.moodboard?.groqHtml || null;
  const design = useMemo(() => parseDesign(designJson), [designJson]);
  const derivedTheme = design?.derived_theme;

  const handleGenerate = useCallback((id: string, type: ReferenceType) => {
    setSelectedId(id);
    setRefType(type);
    setRegenCount(0);
    generateMoodboard({ referenceId: id, referenceType: type, forceRegenerate: false });
  }, [generateMoodboard]);

  const handleRegenerate = useCallback(() => {
    if (!selectedId) return;
    setRegenCount(c => c + 1);
    generateMoodboard({ referenceId: selectedId, referenceType: refType, forceRegenerate: true });
  }, [selectedId, refType, generateMoodboard]);

  return (
    <>
      {lightboxOpen && design && (
        <MoodboardLightbox design={design} onClose={() => setLightboxOpen(false)}/>
      )}

      <div style={{display:'flex',flexDirection:'column',height:'100dvh',width:'100%',minWidth:0,overflow:'hidden',background:'#faf7f4'}}>

        {/* ── HEADER BAR ── */}
        <header style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 32px',borderBottom:'0.8px solid #ede7df',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(8px)',zIndex:10}}>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <SidebarMenuButton/>
            <div>
              <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:'22px',fontWeight:300,fontStyle:'italic',color:'#1a1512',margin:0,letterSpacing:'-0.3px'}}>
                Moodboard
              </h1>
              {derivedTheme && (
                <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:'10px',fontWeight:300,letterSpacing:'2px',textTransform:'uppercase',color:'#9b7050',opacity:0.85}}>
                  {derivedTheme}
                </span>
              )}
            </div>
            {moodboard && (
              <span style={{display:'inline-flex',alignItems:'center',gap:'4px',fontSize:'9px',fontWeight:500,letterSpacing:'2px',textTransform:'uppercase',color:'#9b7050',padding:'3px 10px',borderRadius:'2px',background:'rgba(155,112,80,0.08)'}}>
                <RiSparklingFill style={{width:'9px',height:'9px'}}/> Groq AI
              </span>
            )}
          </div>

          {moodboard && (
            <div style={{display:'flex',gap:'8px'}}>
              <button onClick={()=>setLightboxOpen(true)} style={{display:'flex',alignItems:'center',gap:'6px',borderRadius:'100px',border:'0.8px solid #e0d8ce',background:'white',padding:'8px 16px',fontSize:'12px',fontWeight:400,color:'#6b5d4f',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.5px'}}>
                <TbMaximize style={{width:'14px',height:'14px'}}/> Fullscreen
              </button>
              <button onClick={handleRegenerate} disabled={isPending} style={{display:'flex',alignItems:'center',gap:'6px',borderRadius:'100px',border:'0.8px solid #e0c8c8',background:isPending?'#faf7f4':'#fdf0f0',padding:'8px 16px',fontSize:'12px',fontWeight:400,color:'#9b4448',cursor:'pointer',opacity:isPending?0.5:1,fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.5px'}}>
                <TbWand style={{width:'14px',height:'14px'}}/> {isPending?'Generating…':'Regenerate'}
              </button>
            </div>
          )}
        </header>

        {/* ── SOURCE SELECTOR ── */}
        <div style={{borderBottom:'0.8px solid #ede7df',padding:'14px 32px',background:'rgba(250,247,244,0.8)'}}>
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            {conversations.length>0&&(
              <div>
                <p style={{marginBottom:'8px',fontSize:'8px',fontWeight:500,letterSpacing:'4px',textTransform:'uppercase',color:'#b0a090'}}>Conversations</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
                  {conversations.slice(0,8).map((conv: any)=>(
                    <button key={conv.conversationId} onClick={()=>handleGenerate(conv.conversationId,'CONVERSATION')} style={{borderRadius:'100px',padding:'6px 16px',fontSize:'12px',fontWeight:400,border:selectedId===conv.conversationId?'none':'0.8px solid #e0d8ce',background:selectedId===conv.conversationId?'#1a1512':'white',color:selectedId===conv.conversationId?'#f0e8d8':'#6b5d4f',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.3px'}}>
                      {conv.title?(conv.title.length>30?conv.title.slice(0,30)+'…':conv.title):'Conversation'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {collections.length>0&&(
              <div>
                <p style={{marginBottom:'8px',fontSize:'8px',fontWeight:500,letterSpacing:'4px',textTransform:'uppercase',color:'#b0a090'}}>Collections</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
                  {collections.slice(0,8).map((col: any)=>(
                    <button key={col.collectionId} onClick={()=>handleGenerate(col.collectionId,'COLLECTION')} style={{borderRadius:'100px',padding:'6px 16px',fontSize:'12px',fontWeight:400,border:selectedId===col.collectionId?'none':'0.8px solid #e0d8ce',background:selectedId===col.collectionId?'#c4747a':'white',color:selectedId===col.collectionId?'white':'#6b5d4f',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.3px'}}>
                      {col.name.length>30?col.name.slice(0,30)+'…':col.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── MAIN ── */}
        <main style={{flex:1,display:'flex',flexDirection:'column',overflowY:'auto',minHeight:0}}>
          {isPending&&(
            <div style={{padding:'32px',maxWidth:'680px',margin:'0 auto',width:'100%'}}>
              <MoodboardSkeleton/>
              <div style={{marginTop:'24px',textAlign:'center'}}>
                <FashionLoader/>
                <p style={{marginTop:'12px',fontSize:'13px',fontWeight:400,color:'#9c8c78',letterSpacing:'0.5px'}}>
                  {regenCount>0?'Crafting a new theme…':'Reading your images and deriving a theme…'}
                </p>
                <p style={{marginTop:'4px',fontSize:'11px',color:'#b8aa98',fontWeight:300,letterSpacing:'0.3px'}}>
                  Groq AI is building your editorial board
                </p>
              </div>
            </div>
          )}

          {status==='error'&&(
            <div style={{display:'flex',flex:1,flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'16px',padding:'60px 24px'}}>
              <div style={{borderRadius:'20px',background:'#fdf0f0',padding:'24px',textAlign:'center',border:'0.8px solid #f0d0d2'}}>
                <p style={{fontSize:'13px',fontWeight:500,color:'#9b4448',fontFamily:"'DM Sans',sans-serif"}}>Couldn't generate moodboard</p>
                <p style={{marginTop:'4px',fontSize:'11px',color:'#c07878',fontWeight:300}}>Check your GROQ_API_KEY in .env</p>
              </div>
              <button onClick={handleRegenerate} style={{borderRadius:'100px',background:'#1a1512',padding:'10px 24px',fontSize:'13px',color:'#f0e8d8',border:'none',cursor:'pointer',fontFamily:"'DM Sans',sans-serif"}}>Try again</button>
            </div>
          )}

          {status==='idle'&&<EmptyState/>}

          {status==='success'&&moodboard&&(
            <div style={{maxWidth:'680px',width:'100%',margin:'0 auto',padding:'32px 24px 48px'}}>

              {/* Board title + meta */}
              <div style={{marginBottom:'24px'}}>
                <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:'34px',fontWeight:300,letterSpacing:'-0.7px',lineHeight:1.15,color:'#1a1512',fontStyle:'italic',margin:0}}>
                  {moodboard.moodboard.name}
                </h1>
                <div style={{marginTop:'10px',display:'flex',flexWrap:'wrap',alignItems:'center',gap:'8px'}}>
                  <span style={{fontSize:'11px',color:'#b0a090',fontWeight:300}}>{moodboard.moodboard.referenceType==='CONVERSATION'?'Conversation':'Collection'}</span>
                  <span style={{width:'3px',height:'3px',borderRadius:'50%',background:'#c8bdb0'}}/>
                  <span style={{fontSize:'11px',color:'#b0a090',fontWeight:300}}>{images.length} images</span>
                  {regenCount>0&&<><span style={{width:'3px',height:'3px',borderRadius:'50%',background:'#c8bdb0'}}/><span style={{fontSize:'11px',color:'#b0a090',fontWeight:300}}>Version {regenCount+1}</span></>}
                  {derivedTheme&&(
                    <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:'12px',color:'#9b7050',fontStyle:'italic'}}>
                      Theme: {derivedTheme}
                    </span>
                  )}
                </div>
              </div>

              {/* The board */}
              <div ref={containerRef} style={{marginBottom:'16px',width:`${MOODBOARD_FIXED_WIDTH}px`,maxWidth:'100%'}}>
                {design ? <ScaledBoard design={design} containerWidth={MOODBOARD_FIXED_WIDTH}/> : images.length>0 ? <PinGrid images={images.map(img => ({url: img.originalUrl}))}/> : null}
              </div>

              {design && (
                <button onClick={()=>setLightboxOpen(true)} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:'6px',borderRadius:'10px',border:'0.8px solid #e0d8ce',background:'white',padding:'10px',fontSize:'12px',color:'#6b5d4f',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.3px',marginBottom:'28px'}}>
                  <TbMaximize style={{width:'14px',height:'14px'}}/> View fullscreen
                </button>
              )}

              {/* Divider */}
              <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'28px'}}>
                <div style={{flex:1,height:'0.8px',background:'#ede7df'}}/>
                <span style={{fontSize:'8px',letterSpacing:'4px',color:'#c8bdb0',textTransform:'uppercase',fontWeight:500,whiteSpace:'nowrap'}}>Style Details</span>
                <div style={{flex:1,height:'0.8px',background:'#ede7df'}}/>
              </div>

              {allColors.length>0&&<div style={{marginBottom:'32px'}}><ColorPaletteStrip colors={allColors}/></div>}

              {(moodboard.moodboard.styles?.dominantStyles?.length>0||moodboard.moodboard.styles?.occasions?.length>0)&&(
                <div style={{marginBottom:'28px'}}>
                  <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:'9px',fontWeight:500,letterSpacing:'4px',textTransform:'uppercase',color:'#9c8c78',marginBottom:'12px'}}>Style</p>
                  <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
                    {moodboard.moodboard.styles.dominantStyles?.map((s: string)=><Pill key={s} label={s} variant="dark"/>)}
                    {moodboard.moodboard.styles.occasions?.map((o: string)=><Pill key={o} label={o}/>)}
                  </div>
                </div>
              )}

              {moodboard.moodboard.aesthetics&&(
                <div style={{marginBottom:'28px'}}>
                  <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:'9px',fontWeight:500,letterSpacing:'4px',textTransform:'uppercase',color:'#9c8c78',marginBottom:'12px'}}>Aesthetic</p>
                  <blockquote style={{borderLeft:'2px solid #e0c8c8',paddingLeft:'20px',fontFamily:"'Cormorant Garamond',serif",fontSize:'15px',lineHeight:'1.7',color:'#8a7a6a',fontStyle:'italic',margin:0}}>
                    {moodboard.moodboard.aesthetics}
                  </blockquote>
                </div>
              )}

              <div style={{marginTop:'8px',display:'flex',justifyContent:'center'}}>
                <button onClick={handleRegenerate} disabled={isPending} style={{display:'flex',alignItems:'center',gap:'8px',borderRadius:'100px',border:'0.8px solid #e0d8ce',background:'#faf7f4',padding:'12px 28px',fontSize:'13px',fontWeight:400,color:'#6b5d4f',cursor:'pointer',opacity:isPending?0.4:1,fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.5px'}}>
                  <TbWand style={{width:'15px',height:'15px'}}/> Generate a new design
                </button>
              </div>

            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default MoodboardPage;