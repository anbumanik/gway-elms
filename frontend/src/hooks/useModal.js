import { useState, useCallback } from 'react';

const useModal = () => {
  const [open, setOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const openModal = useCallback((item = null) => {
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
