import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import { ChangeEvent } from 'react';

interface CustomPaginationProps {
  count?: number;
  page?: number;
  onChange: (page: number) => void;
  rowsPerPage?: number;
}

const CustomPagination = ({
  count = 0,
  page = 1,
  onChange,
  rowsPerPage = 10,
}: CustomPaginationProps) => {
  const totalPages = Math.ceil(count / rowsPerPage);

  const handlePageChange = (
    _event: ChangeEvent<unknown>,
    selectedPage: number,
  ) => {
    onChange(selectedPage);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        p: 2,
      }}
    >
      <Pagination
        count={totalPages}
        page={page}
        onChange={handlePageChange}
        color="primary"
        shape="rounded"
      />
    </Box>
  );
};

export default CustomPagination;
