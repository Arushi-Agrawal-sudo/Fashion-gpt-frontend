import { useAppSelector } from '@store';
import { messageState } from '@store/reducers/messages';

import FashionLoader from './FashionLoader';

const FashionAnalysisLoader = () => {
  const { statusText } = useAppSelector(messageState);
  return (
    <div className='flex flex-row items-center justify-start gap-2'>
      <FashionLoader />
      <p className='text-brand text-[12px] leading-relaxed sm:text-[16px]'>
        {statusText}
        <span className='inline-flex text-2xl'>
          <span className='animate-[pulse_1.4s_ease-in-out_0s_infinite]'>
            .
          </span>
          <span className='animate-[pulse_1.4s_ease-in-out_0.2s_infinite]'>
            .
          </span>
          <span className='animate-[pulse_1.4s_ease-in-out_0.4s_infinite]'>
            .
          </span>
        </span>
      </p>
    </div>
  );
};

export default FashionAnalysisLoader;
