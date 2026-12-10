import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';

const CustomPagination = ({
  count = 0,
  page = 1,
  onChange,
  rowsPerPage = 10
}) => {
  const totalPages = Math.ceil(count / rowsPerPage);

  const handlePageChange = (event, selectedPage) => {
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
