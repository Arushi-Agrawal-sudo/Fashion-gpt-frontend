import React, { useEffect, useRef, useState } from 'react';
import { combineClassnames } from '@utils';

const THUMB_HEIGHT = 48;
const TRACK_PADDING = 4;

const Scrollbar = () => {
  const [thumbTop, setThumbTop] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragInfo = useRef({ startY: 0, startScrollTop: 0 });

  useEffect(() => {
    const track = trackRef.current;
    const parentElement = track?.parentElement;

    if (!parentElement || !track) return;

    const checkVisibility = () => {
      const { clientHeight, scrollHeight } = parentElement;
      setIsVisible(scrollHeight > clientHeight);
    };

    checkVisibility();
    const resizeObserver = new ResizeObserver(checkVisibility);
    resizeObserver.observe(parentElement);

    const handleParentScroll = () => {
      const { scrollHeight, clientHeight, scrollTop } = parentElement;

      const trackHeight = track.clientHeight;
      const maxThumbTravel = trackHeight - THUMB_HEIGHT - TRACK_PADDING * 2;

      const maxScrollTop = scrollHeight - clientHeight;

      if (maxScrollTop > 0 && maxThumbTravel > 0) {
        const currentTop = (scrollTop / maxScrollTop) * maxThumbTravel;
        setThumbTop(currentTop);
      }
    };

    parentElement.addEventListener('scroll', handleParentScroll);

    handleParentScroll();

    return () => {
      parentElement.removeEventListener('scroll', handleParentScroll);
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !trackRef.current || !trackRef.current.parentElement)
        return;

      const track = trackRef.current;
      const parent = track.parentElement;
      const { scrollHeight, clientHeight } = parent!;

      const deltaY = e.clientY - dragInfo.current.startY;

      const maxScrollTop = scrollHeight - clientHeight;
      const trackHeight = track.clientHeight;
      const maxThumbTravel = trackHeight - THUMB_HEIGHT - TRACK_PADDING * 2;

      const scrollRatio = maxScrollTop / maxThumbTravel;

      const newScrollTop =
        dragInfo.current.startScrollTop + deltaY * scrollRatio;

      parent!.scrollTop = newScrollTop;
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (trackRef.current?.parentElement) {
      setIsDragging(true);
      dragInfo.current = {
        startY: e.clientY,
        startScrollTop: trackRef.current.parentElement.scrollTop,
      };
    }
  };

  return (
    <div
      ref={trackRef}
      className={combineClassnames(
        'absolute top-0 right-0 bottom-0 w-4 bg-transparent p-1 transition-opacity duration-300',
        isVisible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div
        className={combineClassnames(
          'bg-line w-full cursor-pointer rounded-full transition-colors duration-200',
          isDragging ? 'bg-ink' : 'hover:bg-brand',
        )}
        style={{
          height: `${THUMB_HEIGHT}px`,
          transform: `translateY(${thumbTop}px)`,
        }}
        onMouseDown={handleMouseDown}
      />
    </div>
  );
};

export default Scrollbar;
