import {
  memo,
  useCallback,
useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { VscSend } from 'react-icons/vsc';

import UploadImageIcon from '@assets/svg/UploadImageIcon';
import { useParams } from 'react-router-dom';
import AnimatedPlaceholder from '@components/AnimatedPlaceholder';
import { LABELS } from '@constants/labels';
import useMessageStreaming from '@network/hooks/useMessageStreaming';
import { useAppDispatch, useAppSelector } from '@store';
import {
  messageState,
  setAddNewMessage,
  setCurrentConversationId,
  setNewConversationLoading,
  setNewMessageLoading,
} from '@store/reducers/messages';
import {
  MessageRole,
  MessageType,
  type ChatImage,
  type Message,
} from '@ts/Chat';

import InputImages from './InputImages';

const { UPLOAD_IMAGES_AND_CHAT_ABOUT_YOUR_FASHION_CHOICES } = LABELS;
const ANALYZING_HINT = "Analyzing images… you can start asking now";

const InputArea = () => {
  const { conversationId: urlConversationId } = useParams();
  const dispatch = useAppDispatch();
  const { currentConversationId } = useAppSelector(messageState);
  // Prefer the URL param when present (e.g., navigated from Bulk Upload)
  const effectiveConversationId = urlConversationId || currentConversationId || '';

  const [inputFocused, setInputFocused] = useState(false);
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const cursorRef = useRef<number>(0);

  const hasFiles = selectedFiles.length > 0;

  const { handleStream } = useMessageStreaming();

  const handleSend = async () => {
    const query = input.trim();
    const images = selectedFiles;
    if (!query) return;

    setInput('');
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    const imagePromises = images.map((file, index) => {
      return new Promise<Partial<ChatImage>>((resolve) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        const imageId = file.name + index.toString() + Date.now().toString();

        img.onload = () => {
          resolve({
            filename: file.name,
            originalUrl: objectUrl,
            imageId: imageId,
            isLocal: true,
          });
        };

        img.onerror = () => {
          resolve({
            filename: file.name,
            originalUrl: objectUrl,
            imageId: imageId,
          });
        };

        img.src = objectUrl;
      });
    });

    const previewImages = await Promise.all(imagePromises);

    const optimisticId = Date.now().toString();

    const userMessage: Message = {
      messageId: optimisticId,
      role: MessageRole.USER,
      text: query,
      images: previewImages,
      createdAt: Date.now(),
      conversationId: '',
      isOptimistic: true,
      type: MessageType.RESPONSE,
    };

    dispatch(setAddNewMessage([userMessage]));
    dispatch(setCurrentConversationId(effectiveConversationId));
    dispatch(setNewMessageLoading(true));

    if (!currentConversationId) {
      dispatch(setNewConversationLoading(true));
    }

    await handleStream({
      conversationId: effectiveConversationId,
      files: images,
      query,
    });
  };

  const handleImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    setSelectedFiles((prev) => [...prev, ...fileArray]);
    inputRef.current?.focus();
  };

  const removeFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    inputRef.current?.focus();
  }, []);

  const renderTextArea = useCallback(() => {
    return (
      <textarea
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        className='text-ink scrollbar field-sizing-content max-h-[200px] min-h-10 w-full flex-1 resize-none border-none bg-transparent p-2 text-sm leading-relaxed outline-0 focus:ring-0 sm:text-base'
        rows={6}
      />
    );
  }, [input]);

  return (
    <div className='border-surface-hover left-0 z-10 border-t bg-transparent p-3 sm:p-6'>
      <div className='border-surface-hover mx-auto flex max-w-[1000px] flex-col gap-2 rounded-xl border bg-white p-1.5 shadow-[0_2px_8px_rgba(212,168,140,0.1)] sm:px-3 sm:py-2.5'>
        {hasFiles && (
          <InputImages
            removeFile={removeFile}
            selectedFiles={selectedFiles}
          />
        )}
        <div className='flex w-full items-end justify-between gap-0 sm:gap-3'>
          <button
            onClick={handleImageUpload}
            className='text-ink-muted hover:bg-canvas hover:text-brand cursor-pointer rounded-md p-2 transition-colors'
            title='Upload images'
          >
            <UploadImageIcon />
          </button>
          <input
            type='file'
            ref={fileInputRef}
            multiple
            accept='image/*'
            className='hidden'
            onChange={handleFileSelect}
          />

          <div className='relative flex flex-1'>
            <AnimatedPlaceholder
              hidden={input !== ''}
              animate={!inputFocused}
            />
            {renderTextArea()}
          </div>

          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className='bg-brand hover:bg-brand-dark disabled:bg-line rounded-md p-2.5 text-white transition-colors disabled:cursor-not-allowed'
          >
            <VscSend className='-rotate-90' />
          </button>
        </div>
      </div>
      <p className='text-ink-muted text-xss mx-auto mt-3 max-w-[800px] text-center sm:text-xs'>
        {UPLOAD_IMAGES_AND_CHAT_ABOUT_YOUR_FASHION_CHOICES}
      </p>
      <p className='text-ink-muted text-xss mx-auto mt-1 max-w-[800px] text-center sm:text-xs'>
        {ANALYZING_HINT}
      </p>
    </div>
  );
};

export default memo(InputArea);
