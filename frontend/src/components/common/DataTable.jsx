import {Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TableSortLabel,Box,} from '@mui/material';
import Loader from './Loader';

const DataTable = ({
  columns = [],
  rows = [],
  getRowId,
  emptyMessage = 'No records found',
  sortBy = '',
  sortOrder = 'asc',
  onSort,
  loading = false,
}) => {

  const hasRows = rows.length > 0;

  const renderCellContent = (row, column) => {
    if (column.render) {
      return column.render(row);
    }
    return row[column.field] ?? '-';
  };

  return (
    <TableContainer
      component={Box}
      sx={{
        width: '100%',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        '&::-webkit-scrollbar': {
          display: 'none',
        },
        border: '1px solid #e2e8f0',
        borderRadius: 2,
      }}
    >
      <Table size="small" sx={{ width: '100%' }}>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f1f5f9' }}>
            {columns.map((column) => (
              <TableCell
                key={column.field}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  color: '#000000',
                  py: 1.2,
                  px: 1.2,
                  borderBottom: '2px solid #cbd5e1',
                  whiteSpace: 'nowrap',
                  '& .MuiTableSortLabel-root': {
                    color: '#000000 !important',
                    fontWeight: 700,
                    '&.Mui-active': {
                      color: '#000000 !important',
                    },
                    '& .MuiTableSortLabel-icon': {
                      color: '#000000 !important',
                    },
                  },
                }}
              >
                {column.sortable && onSort ? (
                  <TableSortLabel
                    active={sortBy === column.field}
                    direction={sortBy === column.field ? sortOrder : 'asc'}
                    onClick={() => onSort(column.field)}
                  >
                    {column.headerName}
                  </TableSortLabel>
                ) : (
                  column.headerName
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell
                colSpan={columns.length || 1}
                align="center"
                sx={{ py: 2, borderBottom: 0 }}
              >
                <Loader message="Loading records..." size={32} minHeight="140px" />
              </TableCell>
            </TableRow>
          ) : hasRows ? (
            rows.map((row, index) => (
              <TableRow
                key={getRowId ? getRowId(row) : index}
                hover
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                  '&:hover': { bgcolor: '#f8fafc' },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    sx={{
                      fontSize: '0.8125rem',
                      color: '#1e293b',
                      py: 1,
                      px: 1.2,
                      borderBottom: '1px solid #f1f5f9',
                      whiteSpace: column.nowrap ? 'nowrap' : 'normal',
                    }}
                  >
                    {renderCellContent(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length || 1}
                align="center"
                sx={{ py: 4, color: '#64748b', fontSize: '0.875rem' }}
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
