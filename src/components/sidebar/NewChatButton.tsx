import { useLocation, useNavigate } from 'react-router-dom';
import { IoMdAdd } from 'react-icons/io';
import { useSetAtom } from 'jotai';

import { sidebarAtom } from '@atoms/sidebarAtom';
import { LABELS } from '@constants/labels';
import { ROUTES } from '@constants/routes';
import { clearMessageStates } from '@store/reducers/messages';
import { useAppDispatch } from '@store';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@constants/query';

const { NEW_CHAT } = LABELS;

const NewChatButton = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const setSidebar = useSetAtom(sidebarAtom);

  const isSameRoute = pathname === ROUTES.CHAT;

  const handleClick = () => {
    if (!isSameRoute) {
      navigate(ROUTES.CHAT);
    }
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.conversationsList,
      exact: true,
      refetchType: 'all',
    });
    dispatch(clearMessageStates());
    setSidebar(false);
  };

  return (
    <button
      className='border-brand text-ink hover:bg-brand flex w-full cursor-pointer flex-row items-center justify-center gap-2 rounded-md border p-3 text-sm transition-all duration-300 hover:text-white'
      onClick={handleClick}
    >
      <IoMdAdd className='h-4 w-4' />
      <span>{NEW_CHAT}</span>
    </button>
  );
};

export default NewChatButton;
