import { combineClassnames } from '@utils';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

interface FashionLoaderProps extends DetailedHTMLProps<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> {
  icon?: string;
  className?: string;
}

const FashionLoader = ({
  icon = '✨',
  className = '',
  ...props
}: FashionLoaderProps) => {
  return (
    <div
      {...props}
      className={combineClassnames(
        'fashion-loader inline-block text-lg sm:text-2xl',
        className,
      )}
    >
      {icon}
    </div>
  );
};

export default FashionLoader;
