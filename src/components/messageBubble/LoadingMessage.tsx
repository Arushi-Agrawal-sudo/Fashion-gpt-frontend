import { memo } from 'react';

import FashionLoader from '@components/FashionLoader';
import { LABELS } from '@constants/labels';
import { combineClassnames } from '@utils';

const { APP_NAME, ANALYZING } = LABELS;

export const LoadingMessage = () => (
  <div
    className={combineClassnames(
      `animate-[fadeIn_0.3s]`,
      'border-surface-hover w-full rounded-xl border bg-white p-6',
    )}
  >
    <p className='text-brand mb-3 text-sm font-semibold tracking-wider uppercase'>
      {APP_NAME}
    </p>
    <div className='text-ink flex items-center gap-2 leading-relaxed whitespace-pre-wrap'>
      <FashionLoader className='inline-block' />
      <span>{ANALYZING}</span>
    </div>
  </div>
);

export default memo(LoadingMessage);
