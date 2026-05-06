import { memo } from 'react';
import { LABELS } from '@constants/labels';

import FeatureInfoTiles from './FeatureInfoTiles';
import SidebarMenuButton from '../../components/sidebar/SidebarMenuButton';

const { WELCOME_TO_FASH_NOVA_AI, YOUR_PERSONAL_FASHION_DESIGN_ASSISTANT } =
  LABELS;

const EmptyChatWindow = () => {
  return (
    <div className='flex max-h-full w-full max-w-[1000px] flex-col overflow-hidden text-center'>
      <SidebarMenuButton className='absolute top-0 left-0 m-2' />
      <div className='mt-10 mb-2 shrink-0'>
        <h1 className='mb-2 text-4xl sm:text-6xl'>👗</h1>
        <h3 className='text-brand font-serif text-2xl font-medium tracking-wide sm:text-4xl'>
          {WELCOME_TO_FASH_NOVA_AI}
        </h3>
        <p className='text-ink-muted text-xs sm:text-sm'>
          {YOUR_PERSONAL_FASHION_DESIGN_ASSISTANT}
        </p>
      </div>

      <FeatureInfoTiles />
    </div>
  );
};

export default memo(EmptyChatWindow);
