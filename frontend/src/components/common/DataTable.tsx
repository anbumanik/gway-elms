import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  useTheme,
} from '@mui/material';
import { ReactNode } from 'react';
import { BLUE_PALETTE } from '../../theme';
import Loader from './Loader';

export interface Column<T> {
  field: string;
  headerName: string;
  sortable?: boolean;
  nowrap?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  maxWidth?: string | number;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns?: Column<T>[];
  rows?: T[];
  getRowId?: (row: T) => string;
  emptyMessage?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (field: string) => void;
  loading?: boolean;
}

const DataTable = <T extends object>({
  columns = [],
  rows = [],
  getRowId,
  emptyMessage = 'No records found',
  sortBy = '',
  sortOrder = 'asc',
  onSort,
  loading = false,
}: DataTableProps<T>) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const hasRows = rows.length > 0;

  const renderCellContent = (row: T, column: Column<T>): ReactNode => {
    if (column.render) {
      return column.render(row);
    }
    const record = row as Record<string, unknown>;
    const value = record[column.field];
    return value !== undefined && value !== null && value !== ''
      ? String(value)
      : '-';
  };

  return (
    <TableContainer
      component={Box}
      sx={{
        width: '100%',
        overflowX: 'auto',
        scrollbarWidth: 'thin',
        border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
        borderRadius: '8px',
        bgcolor: 'background.paper',
      }}
    >
      <Table size="small" sx={{ width: '100%', borderCollapse: 'collapse' }}>
        <TableHead>
          <TableRow
            sx={{ bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100] }}
          >
            {columns.map((column) => (
              <TableCell
                key={column.field}
                align={column.align || 'left'}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  color: isDark ? '#ffffff' : BLUE_PALETTE[950],
                  py: 1.35,
                  px: 1.75,
                  width: column.width,
                  borderBottom: `2px solid ${isDark ? BLUE_PALETTE[600] : BLUE_PALETTE[300]}`,
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                  '& .MuiTableSortLabel-root': {
                    color: `${isDark ? '#ffffff' : BLUE_PALETTE[950]} !important`,
                    fontWeight: 700,
                    '&.Mui-active': {
                      color: `${isDark ? BLUE_PALETTE[200] : BLUE_PALETTE[600]} !important`,
                    },
                    '& .MuiTableSortLabel-icon': {
                      color: `${isDark ? BLUE_PALETTE[200] : BLUE_PALETTE[800]} !important`,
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
                <Loader
                  message="Loading records..."
                  size={28}
                  minHeight="140px"
                />
              </TableCell>
            </TableRow>
          ) : hasRows ? (
            rows.map((row, index) => (
              <TableRow
                key={getRowId ? getRowId(row) : index}
                hover
                sx={{
                  '&:nth-of-type(even)': {
                    bgcolor: isDark ? 'rgba(0, 41, 102, 0.35)' : '#F8FBFF',
                  },
                  '&:last-child td': { borderBottom: 0 },
                  '&:hover': {
                    bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    align={column.align || 'left'}
                    sx={{
                      py: 1.25,
                      px: 1.75,
                      fontSize: '0.8125rem',
                      color: 'text.primary',
                      borderBottom: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100]}`,
                      whiteSpace: column.nowrap ? 'nowrap' : 'normal',
                      verticalAlign: 'middle',
                      maxWidth: column.maxWidth,
                      wordBreak: 'break-word',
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
                sx={{ py: 5 }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {emptyMessage}
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
