import { memo, useEffect, useState } from 'react';

import { PLACEHOLDERS } from '@constants/labels';
import { combineClassnames } from '@utils';

const ANIMATED_PLACEHOLDERS = [
  PLACEHOLDERS.ASK_ABOUT_TRENDS_STYLES_COLORS,
  PLACEHOLDERS.DESCRIBE_AN_OUTFIT_OR_UPLOAD_A_PHOTO,
  PLACEHOLDERS.HOW_CAN_I_HELP_STYLE_YOU_TODAY,
  PLACEHOLDERS.NEED_OUTFIT_INSPIRATION_ASK_AWAY,
];

interface AnimatedPlaceholderProps {
  hidden: boolean;
  animate?: boolean;
}

const AnimatedPlaceholder = ({
  hidden,
  animate = true,
}: AnimatedPlaceholderProps) => {
  const [placeholderIndex, setPlaceholderIndex] = useState<number>(0);

  useEffect(() => {
    if (!animate) return;
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % ANIMATED_PLACEHOLDERS.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [animate]);

  return (
    <p
      className={combineClassnames(
        'text-ink-muted pointer-events-none absolute top-1/2 left-0 h-fit w-full -translate-y-1/2 place-items-center truncate overflow-hidden p-2 text-xs leading-relaxed whitespace-nowrap sm:text-sm',
        hidden ? 'hidden' : '',
        animate ? 'animate-slide-cycle' : '',
      )}
    >
      {ANIMATED_PLACEHOLDERS[placeholderIndex]}
    </p>
  );
};

export default memo(AnimatedPlaceholder);
