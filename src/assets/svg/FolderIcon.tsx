import type { SVGProps } from 'react';

const FolderIcon = ({
  open: isOpen,
  ...rest
}: SVGProps<SVGSVGElement> & { open?: boolean }) => {
  if (isOpen) {
    return (
      <svg
        viewBox='0 0 14 14'
        role='img'
        focusable='false'
        aria-hidden='true'
        xmlns='http://www.w3.org/2000/svg'
        {...rest}
      >
        <g
          id='SVGRepo_bgCarrier'
          strokeWidth={0}
        />
        <g
          id='SVGRepo_tracerCarrier'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <g id='SVGRepo_iconCarrier'>
          <path
            fill='#ffa000'
            d='M10.67276443 3.58608316H6.12087531L4.98290303 2.44811088h-2.8449307c-.62588475 0-1.13797228.51208753-1.13797228 1.13797228v6.82783368c0 .62588475.51208753 1.13797228 1.13797228 1.13797228h8.81928517c.48363822 0 .85347921-.369841.85347921-.85347921V4.72405544c0-.62588475-.51208753-1.13797228-1.13797228-1.13797228z'
          />
          <path
            fill='#ffca28'
            d='M11.86763532 5.29304158H4.21477174c-.54053683 0-1.02417505.3982903-1.10952297.93882713l-.96727644 5.32002041h9.01843032c.54053683 0 1.02417505-.3982903 1.10952297-.93882713L12.9771583 6.630159c.14224653-.68278337-.3982903-1.33711743-1.10952298-1.33711743z'
          />
        </g>
      </svg>
    );
  }
  return (
    <svg
      viewBox='0 0 1024 1024'
      className='icon'
      xmlns='http://www.w3.org/2000/svg'
      {...rest}
    >
      <g
        id='SVGRepo_bgCarrier'
        strokeWidth={0}
      />
      <g
        id='SVGRepo_tracerCarrier'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <g id='SVGRepo_iconCarrier'>
        <path
          d='M853.333333 256H469.333333l-85.333333-85.333333H170.666667c-46.933333 0-85.333333 38.4-85.333334 85.333333v170.666667h853.333334v-85.333334c0-46.933333-38.4-85.333333-85.333334-85.333333z'
          fill='#FFA000'
        />
        <path
          d='M853.333333 256H170.666667c-46.933333 0-85.333333 38.4-85.333334 85.333333v426.666667c0 46.933333 38.4 85.333333 85.333334 85.333333h682.666666c46.933333 0 85.333333-38.4 85.333334-85.333333V341.333333c0-46.933333-38.4-85.333333-85.333334-85.333333z'
          fill='#FFCA28'
        />
      </g>
    </svg>
  );
};

export default FolderIcon;
