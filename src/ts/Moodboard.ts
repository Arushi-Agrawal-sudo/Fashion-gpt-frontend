import type { ChatImage } from './Chat';

export interface Color {
  hex: string;
  name: string;
}

export interface MoodboardColorPalette {
  colorDistribution: Record<string, number>;
  dominantColors: Color[];
  primaryColors: Color[];
  shades: string[];
}

export interface MoodboardStyleSummary {
  dominantStyles: string[];
  fabrics: string[];
  occasions: string[];
  patterns: string[];
  totalItems: number;
}

export interface Moodboard {
  aesthetics: string;
  canvaPngUrl?: string | null;
  groqHtml?: string | null;        // ← NEW: Groq-generated HTML moodboard
  colorPalette: MoodboardColorPalette;
  createdAt: number;
  hash: string;
  moodboardId: string;
  name: string;
  referenceId: string;
  referenceType: 'CONVERSATION' | 'COLLECTION';
  styles: MoodboardStyleSummary;
  updatedAt: number;
}

export interface MoodboardRequest {
  referenceId: string;
  referenceType: 'CONVERSATION' | 'COLLECTION';
  forceRegenerate?: boolean;
}

export interface MoodboardResponse {
  images: ChatImage[];
  moodboard: Moodboard;
}