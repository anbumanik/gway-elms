import { useCallback, useState } from 'react';

const useModal = <T = unknown>() => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<T | null>(null);

  const openModal = useCallback((item: T | null = null) => {
    setSelectedItem(item);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setSelectedItem(null);
  }, []);

  return {
    open,
    selectedItem,
    openModal,
    closeModal,
  };
};

export default useModal;
