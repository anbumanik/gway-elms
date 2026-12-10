import { useCallback } from 'react';
import { showToast } from '../utils/toast';

const useToast = () => {
  const showSuccess = useCallback((message: string) => {
    showToast.success(message);
  }, []);

  const showError = useCallback((message: string) => {
    showToast.error(message);
  }, []);

  const showInfo = useCallback((message: string) => {
    showToast.info(message);
  }, []);

  const showWarning = useCallback((message: string) => {
    showToast.warning(message);
  }, []);

  return { showSuccess, showError, showInfo, showWarning };
};

export default useToast;
