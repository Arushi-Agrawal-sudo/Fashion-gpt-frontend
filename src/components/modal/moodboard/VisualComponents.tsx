import type { Color } from '@ts/Moodboard';
import { combineClassnames } from '@utils';
import React from 'react';

// --- Color Components ---

// Keep ColorSwatch for backward compatibility if needed, or we can just add ColorChip here.
export const ColorSwatch = ({
  color,
  size = 'md',
  onClick,
}: {
  color: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-16 h-16 rounded-xl after:content-[attr(data-color)] after:absolute after:-bottom-5 after:left-1/2 after:-translate-x-1/2 after:text-[10px] after:text-ink-muted after:whitespace-nowrap',
  };

  return (
    <div
      className={combineClassnames(
        'relative cursor-pointer rounded-full shadow-sm ring-2 ring-white transition-transform hover:scale-110',
        sizeClasses[size],
      )}
      style={{ backgroundColor: color }}
      onClick={onClick}
      data-color={size === 'lg' ? color : undefined}
      title={color}
    />
  );
};

export const ColorChip = ({
  color,
  label,
  onClick,
}: {
  color: Color;
  label?: string;
  onClick?: () => void;
}) => {
  return (
    <div
      className='group border-surface-hover hover:border-brand flex cursor-pointer items-center gap-2 rounded-full border bg-white py-1.5 pr-3 pl-1.5 shadow-sm transition-all hover:shadow-md'
      onClick={onClick}
      title={color.name}
    >
      <div
        className='h-6 w-6 rounded-full shadow-inner ring-1 ring-black/5'
        style={{ backgroundColor: color.hex }}
      />
      <span className='text-ink group-hover:text-ink font-mono text-xs font-medium capitalize'>
        {label || color.name}
      </span>
    </div>
  );
};

// --- Tag Components ---

// --- Tag Components ---

const Tag = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span
    className={combineClassnames(
      'border-surface-hover text-ink rounded-full border px-3 py-1 text-xs capitalize',
      className,
    )}
  >
    {children}
  </span>
);

export const StyleTag = ({
  label,
  large = false,
}: {
  label: string;
  large?: boolean;
}) => (
  <Tag
    className={
      large
        ? 'from-canvas to-surface text-ink bg-linear-to-br px-4 py-2 text-sm'
        : 'bg-white'
    }
  >
    {label}
  </Tag>
);

export const FabricTag = ({
  label,
  large = false,
}: {
  label: string;
  large?: boolean;
}) => (
  <Tag
    className={
      large
        ? 'bg-brand border-none px-4 py-1.5 font-medium text-white'
        : 'bg-white'
    }
  >
    {label}
  </Tag>
);

export const PatternTag = ({ label }: { label: string }) => (
  <Tag className='from-ink-muted to-ink border-none bg-linear-to-br px-4 py-2 font-medium text-white'>
    {label}
  </Tag>
);

export const MoodKeywordTag = ({ label }: { label: string }) => (
  <span className='from-brand to-brand-dark rounded-full bg-linear-to-br px-5 py-2.5 text-sm font-semibold tracking-wider text-white uppercase shadow-md'>
    {label}
  </span>
);

export const DemoTag = ({ label }: { label: string }) => (
  <span className='bg-brand rounded-2xl px-3.5 py-1.5 text-xs font-medium text-white'>
    {label}
  </span>
);

// --- Layout Components ---

export const SectionTitle = ({
  icon,
  title,
  className,
}: {
  icon: string;
  title: string;
  className?: string;
}) => (
  <div
    className={combineClassnames(
      'border-surface-hover/60 text-ink mb-4 flex items-center gap-3 border-b pb-2 text-sm font-bold tracking-wide uppercase',
      className,
    )}
  >
    <span className='bg-surface-hover/30 flex h-6 w-6 items-center justify-center rounded-full text-base'>
      {icon}
    </span>
    {title}
  </div>
);

export const MoodboardSection = ({
  children,
  className,
  last,
}: {
  children: React.ReactNode;
  className?: string;
  last?: boolean;
}) => (
  <div className={combineClassnames(last ? '' : 'mb-8', className)}>
    {children}
  </div>
);
