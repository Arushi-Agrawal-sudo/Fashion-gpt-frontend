import { MONTH_NAMES } from '@constants';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const combineClassnames = (...classes: ClassValue[]) => {
  return twMerge(clsx(classes));
};

export const convertEpochToHHMM = (epochSeconds: number) => {
  const dateObject = new Date(epochSeconds);

  let hours = dateObject.getHours();
  const minutes = dateObject.getMinutes();

  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  const formattedHours = hours < 10 ? '0' + hours : hours;
  const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;

  return `${formattedHours}:${formattedMinutes} ${period}`;
};

export const getDisplayDate = (time: number) => {
  const date = new Date(time);
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};
