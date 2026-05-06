import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ModalType } from '@constants/modals';
import type { ModalPropsMap } from '@ts/modal';

export interface ModalPropsType<T = unknown> {
  openModalType: ModalType;
  closeOnOutsideClick?: boolean;
  onClose?: () => void;
  childrenProps?: T;
  classNames?: {
    modal?: string;
    overlay?: string;
    container?: string;
  };
}

interface ModalState<K extends ModalType = ModalType> {
  isOpen: boolean;
  visible: boolean;
  modalProps?: ModalPropsType<ModalPropsMap[K]>;
}

const initialState: ModalState = {
  isOpen: false,
  visible: false,
};

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    setVisible: (state, { payload }: PayloadAction<boolean>) => {
      state.visible = payload;
    },
    openModal: (state, { payload }: PayloadAction<ModalPropsType<any>>) => {
      state.isOpen = true;
      state.modalProps = payload;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
    resetModal: (state) => {
      state.modalProps = undefined;
    },
  },
});

export const { setVisible, openModal, closeModal, resetModal } =
  modalSlice.actions;

export const modalManager = (state: { modal: ModalState }) => state.modal;

export default modalSlice.reducer;
