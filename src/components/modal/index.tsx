import { Activity, useEffect, useState, type FC, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';

import { MODAL_COMPONENTS, type ModalType } from '@constants/modals';
import store, { useAppDispatch, useAppSelector } from '@store';
import {
  closeModal,
  modalManager,
  openModal,
  resetModal,
  setVisible,
  type ModalPropsType,
} from '@store/reducers/modals';
import type { ModalPropsMap } from '@ts/modal';
import { combineClassnames } from '@utils';

const modalRoot = document.querySelector('#modal-root') as Element;

const Modal = () => {
  const dispatch = useAppDispatch();
  const { isOpen, visible, modalProps } = useAppSelector(modalManager);
  const {
    openModalType,
    childrenProps,
    classNames,
    closeOnOutsideClick = true,
    onClose,
  } = modalProps || {};

  const [Component, setComponent] = useState<FC<any> | null>(null);

  useEffect(() => {
    if (isOpen) dispatch(setVisible(isOpen));
  }, [isOpen]);

  const handleClose = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target === e.currentTarget && closeOnOutsideClick) {
      onClose?.();
      Modal.close();
    }
  };

  useEffect(() => {
    if (openModalType) {
      setComponent(() => MODAL_COMPONENTS[openModalType]);
    }
  }, [openModalType]);

  return createPortal(
    <Activity mode={visible ? 'visible' : 'hidden'}>
      <div
        className={combineClassnames(
          'fixed inset-0 z-50',
          classNames?.modal,
          isOpen ? 'animate-fade-in' : 'animate-fade-out',
        )}
        onAnimationEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          if (!isOpen) {
            dispatch(setVisible(false));
            dispatch(resetModal());
          }
        }}
      >
        <div
          className={combineClassnames(
            'relative z-1 flex h-full w-full items-end justify-center lg:items-center lg:p-10',
            classNames?.container,
            isOpen ? 'animate-slide-up' : 'animate-slide-down',
          )}
          onClick={handleClose}
        >
          {Component && modalProps && <Component {...(childrenProps as any)} />}
        </div>
      </div>
    </Activity>,
    modalRoot,
  );
};

Modal.close = () => {
  store.dispatch(closeModal());
};

Modal.open = <T extends ModalType>(
  payload: ModalPropsType<ModalPropsMap[T]>,
) => {
  const state = store.getState() as any;
  if (state.modal.visible) {
    Modal.close();
    setTimeout(() => {
      store.dispatch(openModal(payload));
    }, 600);
  } else {
    Modal.close();
    return store.dispatch(openModal(payload));
  }
};

export default Modal;
