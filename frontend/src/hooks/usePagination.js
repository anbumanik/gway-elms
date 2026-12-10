import { useState, useCallback } from 'react';

const usePagination = (rowsPerPage = 5) => {
  const [page, setPage] = useState(1);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  const paginate = useCallback(
    (items = []) => {
      const startIndex = (page - 1) * rowsPerPage;
      return items.slice(startIndex, startIndex + rowsPerPage);
    },
    [page, rowsPerPage]
  );

  return {
    page,
    setPage,
    resetPage,
    rowsPerPage,
    paginate,
  };
};

export default usePagination;
