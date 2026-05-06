import { combineClassnames } from '@utils';
import type { ClassValue } from 'clsx';
import { useState, type ReactNode } from 'react';
import { IoIosArrowForward } from 'react-icons/io';

interface CollapsibleProps {
  title: string;
  borderTop?: boolean;
  children?: ReactNode;
  actionItems?: ReactNode;
  classNames?: {
    root?: ClassValue;
    button?: ClassValue;
    arrow?: ClassValue;
    title?: ClassValue;
    grid?: ClassValue;
    container?: ClassValue;
    actionItemContainer?: ClassValue;
  };
}

const Collapsible = ({
  title,
  children,
  classNames,
  actionItems,
  borderTop = true,
}: CollapsibleProps) => {
  const [open, setOpen] = useState(true);
  return (
    <div
      className={combineClassnames(
        'relative flex flex-col',
        open ? 'h-full' : '',
        classNames?.root ?? '',
      )}
    >
      {borderTop && <div className='bg-brand h-px w-full shrink-0' />}
      <button
        className={combineClassnames(
          'bg-surface-hover flex cursor-pointer flex-row items-center justify-start gap-1 p-1 px-2',
          classNames?.button ?? '',
        )}
        onClick={() => setOpen((prev) => !prev)}
      >
        <IoIosArrowForward
          className={combineClassnames(
            'text-brand-dark transition-transform duration-200',
            open ? 'rotate-90' : '',
            classNames?.arrow ?? '',
          )}
        />
        <span
          className={combineClassnames(
            'text-brand-dark flex-1 text-left font-semibold',
            classNames?.title ?? '',
          )}
        >
          {title}
        </span>
        <div
          className={combineClassnames(
            'flex flex-row items-center justify-center gap-1',
            classNames?.actionItemContainer,
          )}
        >
          {actionItems}
        </div>
      </button>
      <div
        className={combineClassnames(
          'relative grid h-full transition-[grid-template-rows] duration-200 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          classNames?.grid ?? '',
        )}
      >
        <div
          className={combineClassnames(
            'relative flex-1 overflow-hidden',
            classNames?.container ?? '',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Collapsible;
