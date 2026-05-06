import { useCallback, useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { RiSparklingFill } from 'react-icons/ri';
import { MdLogout } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { useDispatch } from 'react-redux';
import { sidebarAtom } from '@atoms/sidebarAtom';
import { LABELS } from '@constants/labels';
import { MODAL_TYPES } from '@constants/modals';
import { ROUTES } from '@constants/routes';
import { combineClassnames } from '@utils';
import { clearNewMessages, setCurrentConversationId } from '@store/reducers/messages';
import { useAuth } from '@context/AuthContext';

import ChatHistoryList from './ChatHistoryList';
import CollectionList from './CollectionList';
import NewChatButton from './NewChatButton';
import Collapsible from '../Collapsible';
import Modal from '../modal';
import { useAppSelector } from '../../store';

const { APP_NAME } = LABELS;

const MIN_SIDEBAR_WIDTH = 200;
const MAX_SIDEBAR_WIDTH = 500;

const Sidebar = () => {
  const [showSidebar, setShowSidebar] = useAtom(sidebarAtom);
  const [isResizing, setIsResizing] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(300);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, logout } = useAuth();

  const { jobState, uploadProgress } = useAppSelector(
    (state) => state.bulkUpload,
  );
  const isUploading = jobState.status === 'uploading';
  const isProcessing = jobState.status === 'processing';

  const sidebarRef = useRef<HTMLElement>(null);

  const startResizing = () => {
    setIsResizing(true);
  };

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing && sidebarRef.current) {
        const newSize =
          mouseMoveEvent.clientX -
          sidebarRef.current.getBoundingClientRect().left;

        if (MIN_SIDEBAR_WIDTH <= newSize && newSize <= MAX_SIDEBAR_WIDTH)
          setSidebarWidth(newSize);
      }
    },
    [isResizing],
  );

  useEffect(() => {
    window.addEventListener('mousemove', resize);
    window.addEventListener('mouseup', stopResizing);
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [resize, stopResizing]);

  const handleMoodboardClick = () => {
    dispatch(setCurrentConversationId());
    dispatch(clearNewMessages());
    navigate(ROUTES.MOODBOARD);
    setShowSidebar(false);
  };

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <>
      <button
        onClick={() => setShowSidebar(false)}
        className={combineClassnames(
          'bg-overlay fixed inset-0 z-20 h-full w-full transition-opacity duration-300 md:hidden',
          showSidebar
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        ref={sidebarRef}
        className={combineClassnames(
          'bg-sidebar fixed z-21 flex h-dvh shrink-0 transform flex-row overflow-hidden border-0 transition-transform duration-300 md:relative md:w-72 md:translate-x-0 md:transform-none',
          showSidebar ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{ width: sidebarWidth }}
        onMouseDown={(e) => e.preventDefault()}
      >
        <div className='flex w-full flex-1 flex-col'>
          <div className='border-b-line flex flex-col gap-2 border-b p-3'>
            <div className='flex w-full flex-row justify-between'>
              <h1 className='font-playfair text-brand text-xl font-light tracking-widest'>
                {APP_NAME}
              </h1>
              <button
                onClick={() => setShowSidebar(false)}
                className='md:hidden'
              >
                <IoMdClose className='text-brand text-xl' />
              </button>
            </div>
            <NewChatButton />
            <button
              onClick={() => {
                setShowSidebar(false);
                Modal.open({ openModalType: MODAL_TYPES.BULK_UPLOAD });
              }}
              className='bg-brand/10 text-brand relative mt-2 flex w-full flex-row items-center justify-center gap-2 overflow-hidden rounded-lg py-3 transition-all duration-300 hover:scale-[1.02] active:translate-y-0.5'
            >
              {(isUploading || isProcessing) && (
                <div
                  className='bg-brand/20 absolute inset-0 left-0 transition-all duration-300'
                  style={{ width: `${isUploading ? uploadProgress : 100}%` }}
                />
              )}
              <span className='relative z-10 flex flex-row items-center justify-center gap-2'>
                <IoMdAdd className='text-xl' />
                <p className='font-bold'>
                  {isUploading
                    ? `Uploading... ${uploadProgress}%`
                    : isProcessing
                      ? 'Processing AI...'
                      : 'Bulk Upload'}
                </p>
              </span>
            </button>
          </div>
          <div className='h-wull flex w-full flex-1 flex-col'>
            <Collapsible
              title='Conversations'
              borderTop={false}
            >
              <ChatHistoryList />
            </Collapsible>
            <Collapsible
              title='Collections'
              actionItems={
                <IoMdAdd
                  className='text-brand-dark cursor-pointer transition-all duration-300 hover:scale-125 active:translate-y-0.5'
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSidebar(false);
                    Modal.open({
                      openModalType: MODAL_TYPES.CREATE_COLLECTION,
                    });
                  }}
                />
              }
            >
              <CollectionList />
            </Collapsible>

            {/* Moodboard Nav Item */}
            <div className='border-t-line border-t px-2 py-3'>
              <button
                onClick={handleMoodboardClick}
                className='border-line group hover:bg-line flex w-full cursor-pointer flex-row items-center justify-start gap-2 rounded-lg border p-2 transition-all duration-200'
              >
                <RiSparklingFill className='text-brand h-4 w-4' />
                <p className='text-ink text-sm sm:text-base'>Moodboard</p>
              </button>
            </div>

          </div>

          {/* User info + logout */}
          <div className='border-t-line flex items-center justify-between border-t px-3 py-3'>
            <span className='text-ink truncate text-sm font-medium'>
              {user?.username ?? ''}
            </span>
            <button
              onClick={handleLogout}
              title='Sign out'
              className='text-brand hover:text-red-400 ml-2 flex-shrink-0 rounded-lg p-1.5 transition-colors'
            >
              <MdLogout className='text-lg' />
            </button>
          </div>
        </div>
        <div
          className='group bg-line relative hidden h-full w-0.5 cursor-col-resize md:flex'
          onMouseDown={startResizing}
        >
          <div className='bg-brand absolute top-0 right-0 bottom-0 z-10 hidden w-1 opacity-60 group-hover:block' />
        </div>
      </aside>
    </>
  );
};

export default Sidebar;