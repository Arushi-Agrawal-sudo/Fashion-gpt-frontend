import { type FC } from 'react';
import { AiOutlineClose } from 'react-icons/ai';

import type { OptionMenuProps } from '@ts/modal';

import Modal from '.';

const OptionMenuModal: FC<OptionMenuProps> = ({ items, title }) => {
  const handleClick = (index: number) => {
    Modal.close();
    items[index]?.onClick?.();
  };

  return (
    <div className='w-full rounded-t-lg bg-white'>
      <div className='border-b-line relative flex flex-row items-center justify-center border-b p-4'>
        <div className='text-center text-lg font-semibold'>{title}</div>
        <button
          className='absolute top-0 right-0 m-4 text-gray-500 hover:text-gray-700'
          onClick={() => Modal.close()}
        >
          <AiOutlineClose />
        </button>
      </div>
      <div className='flex flex-col gap-4 p-4'>
        {items.map(({ label, icon: Icon }, index) => (
          <button
            key={index}
            onClick={() => handleClick(index)}
            className='flex flex-row items-center gap-2 px-2 py-1 active:bg-gray-100'
          >
            {Icon && <Icon className='text-lg text-gray-700' />}
            <p className='text-base font-medium text-gray-700'>{label}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default OptionMenuModal;
