import Chip from '@mui/material/Chip';
import { BLUE_PALETTE } from '../../theme';

interface StatusStyle {
  bg: string;
  border: string;
  color: string;
}

const STATUS_STYLES: Record<string, StatusStyle> = {
  Pending: { bg: '#FFFBEB', border: '#FDE68A', color: '#B45309' },
  Approved: { bg: '#F0FDF4', border: '#BBF7D0', color: '#15803D' },
  Rejected: { bg: '#FEF2F2', border: '#FECACA', color: '#DC2626' },
  Cancelled: {
    bg: BLUE_PALETTE[50],
    border: BLUE_PALETTE[200],
    color: BLUE_PALETTE[800],
  },
  Active: { bg: '#F0FDF4', border: '#BBF7D0', color: '#15803D' },
  Inactive: {
    bg: BLUE_PALETTE[50],
    border: BLUE_PALETTE[200],
    color: BLUE_PALETTE[700],
  },
  'On Leave': {
    bg: BLUE_PALETTE[100],
    border: BLUE_PALETTE[300],
    color: BLUE_PALETTE[600],
  },
};

interface StatusBadgeProps {
  status?: string;
}

const StatusBadge = ({ status = 'Pending' }: StatusBadgeProps) => {
  const style = STATUS_STYLES[status] || {
    bg: BLUE_PALETTE[50],
    border: BLUE_PALETTE[200],
    color: BLUE_PALETTE[800],
  };

  return (
    <Chip
      label={status}
      size="small"
      sx={{
        bgcolor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        fontWeight: 700,
        fontSize: '0.75rem',
      }}
    />
  );
};

export default StatusBadge;
