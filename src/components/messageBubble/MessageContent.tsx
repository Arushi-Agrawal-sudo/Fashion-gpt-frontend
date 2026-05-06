import { memo } from 'react';
import Markdown from 'react-markdown';

interface MessageContentProps {
  text?: string;
}

const MessageContent = ({ text = '' }: MessageContentProps) => (
  <Markdown
    components={{
      ul: ({ ...props }) => (
        <ul
          className='mb-4 list-disc space-y-1 pl-6'
          {...props}
        />
      ),
      ol: ({ ...props }) => (
        <ol
          className='mb-4 list-decimal space-y-1 pl-6'
          {...props}
        />
      ),
      li: ({ ...props }) => (
        <li
          className='pl-1 text-[12px] leading-relaxed sm:text-[16px]'
          {...props}
        />
      ),
      a: ({ ...props }) => (
        <a
          {...props}
          target='_blank'
          rel='noopener noreferrer'
          className='font-medium text-blue-600 transition-colors duration-200 hover:text-blue-800 hover:underline'
        />
      ),
      p: ({ ...props }) => (
        <p
          className='text-[12px] leading-relaxed sm:text-[16px]'
          {...props}
        />
      ),
      h1: ({ ...props }) => (
        <h1
          className='text-[18px] font-bold tracking-tight sm:text-[22px]'
          {...props}
        />
      ),
      h2: ({ ...props }) => (
        <h2
          className='text-[17px] font-semibold tracking-tight sm:text-[21px]'
          {...props}
        />
      ),
      h3: ({ ...props }) => (
        <h3
          className='text-[16px] font-semibold sm:text-[20px]'
          {...props}
        />
      ),
      h4: ({ ...props }) => (
        <h4
          className='text-[15px] font-semibold sm:text-[19px]'
          {...props}
        />
      ),
      h5: ({ ...props }) => (
        <h5
          className='text-[14px] font-semibold sm:text-[18px]'
          {...props}
        />
      ),
      h6: ({ ...props }) => (
        <h6
          className='text-[13px] font-semibold sm:text-[17px]'
          {...props}
        />
      ),
      blockquote: ({ ...props }) => (
        <blockquote
          className='my-4 border-l-4 border-gray-300 pl-4 italic'
          {...props}
        />
      ),
      code: ({ className, children, ...props }: any) => {
        const isInline = !className;
        return isInline ? (
          <code
            className='rounded border bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-red-500 dark:border-gray-700 dark:bg-gray-800'
            {...props}
          >
            {children}
          </code>
        ) : (
          <div className='my-4 overflow-hidden rounded-lg bg-gray-900 text-white'>
            <div className='border-b border-gray-700 bg-gray-800 px-4 py-2 text-xs text-gray-400'>
              Code
            </div>
            <code
              className='block overflow-x-auto p-4 font-mono text-sm'
              {...props}
            >
              {children}
            </code>
          </div>
        );
      },
      hr: ({ ...props }) => (
        <hr
          className='my-2 border-gray-200 dark:border-gray-700'
          {...props}
        />
      ),
      table: ({ ...props }) => (
        <div className='my-6 overflow-x-auto'>
          <table
            className='min-w-full divide-y divide-gray-200 border dark:divide-gray-700 dark:border-gray-700'
            {...props}
          />
        </div>
      ),
      th: ({ ...props }) => (
        <th
          className='bg-gray-50 px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase dark:bg-gray-800 dark:text-gray-400'
          {...props}
        />
      ),
      td: ({ ...props }) => (
        <td
          className='border-t px-4 py-3 text-sm whitespace-nowrap text-gray-600 dark:border-gray-700 dark:text-gray-300'
          {...props}
        />
      ),
    }}
  >
    {text}
  </Markdown>
);

export default memo(MessageContent);
