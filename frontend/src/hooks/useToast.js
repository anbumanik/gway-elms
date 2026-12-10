import { useCallback } from 'react';
import { showToast } from '../utils/toast';

const useToast = () => {
  const showSuccess = useCallback((message) => {
    showToast.success(message);
  }, []);

  const showError = useCallback((message) => {
    showToast.error(message);
  }, []);

  const showInfo = useCallback((message) => {
    showToast.info(message);
  }, []);

  const showWarning = useCallback((message) => {
    showToast.warning(message);
  }, []);

  return { showSuccess, showError, showInfo, showWarning };
};

export default useToast;
