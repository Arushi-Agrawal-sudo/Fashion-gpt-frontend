import { useSetAtom } from 'jotai';
import { IoIosMenu } from 'react-icons/io';

import { sidebarAtom } from '@atoms/sidebarAtom';
import { combineClassnames } from '@utils';

interface SidebarMenuButtonProps {
  className?: string;
}

const SidebarMenuButton = ({ className }: SidebarMenuButtonProps) => {
  const setShowSidebar = useSetAtom(sidebarAtom);
  return (
    <button
      onClick={() => setShowSidebar(true)}
      className={combineClassnames(
        'mx-2 flex h-9 w-9 items-center justify-center rounded-md outline-0 focus:outline-0 active:opacity-50 sm:mx-3 md:hidden',
        className,
      )}
    >
      <IoIosMenu className='text-brand text-xl' />
    </button>
  );
};

export default SidebarMenuButton;
