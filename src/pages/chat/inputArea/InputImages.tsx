import { memo } from 'react';
import { IoMdClose } from 'react-icons/io';

import MemoisedImage from '@components/MemoisedImage';

interface InputImagesProps {
  selectedFiles: File[];
  removeFile: (index: number) => void;
}

interface ImageComponentProps {
  file: File;
  index: number;
  removeFile: (index: number) => void;
}

const ImageComponent = memo(
  ({ file, index, removeFile }: ImageComponentProps) => {
    const imageUrl = URL.createObjectURL(file);

    return (
      <div className='group border-surface-hover relative h-16 w-16 shrink-0 overflow-hidden rounded-md border'>
        <MemoisedImage
          src={imageUrl}
          alt={file.name}
          className='h-full w-full object-cover'
        />
        <button
          onClick={() => removeFile(index)}
          className='bg-ink/80 hover:bg-ink absolute top-1 right-1 rounded-full p-0.5 text-white'
        >
          <IoMdClose />
        </button>
      </div>
    );
  },
);

const InputImages = ({ selectedFiles, removeFile }: InputImagesProps) => {
  return (
    <div className='flex gap-2 overflow-x-auto px-1 py-1'>
      {selectedFiles.map((file, i) => (
        <ImageComponent
          key={file.name}
          file={file}
          index={i}
          removeFile={removeFile}
        />
      ))}
    </div>
  );
};

export default memo(InputImages);
