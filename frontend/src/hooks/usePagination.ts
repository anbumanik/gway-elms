import { useCallback, useState } from 'react';

const usePagination = (rowsPerPage = 5) => {
  const [page, setPage] = useState<number>(1);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  const paginate = useCallback(
    <T>(items: T[] = []): T[] => {
      const startIndex = (page - 1) * rowsPerPage;
      return items.slice(startIndex, startIndex + rowsPerPage);
    },
    [page, rowsPerPage],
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
