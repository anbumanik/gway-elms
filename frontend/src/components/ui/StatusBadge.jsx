import Chip from '@mui/material/Chip';

const STATUS_STYLES = {
  Pending: { bg: '#fffbeb', border: '#fde68a', color: '#b45309' },
  Approved: { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
  Rejected: { bg: '#fef2f2', border: '#fecaca', color: '#b91c1c' },
  Cancelled: { bg: '#f8fafc', border: '#cbd5e1', color: '#475569' },
  Active: { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
  Inactive: { bg: '#f8fafc', border: '#cbd5e1', color: '#64748b' },
  'On Leave': { bg: '#f0f9ff', border: '#bae6fd', color: '#0369a1' },
};

const StatusBadge = ({ status = 'Pending' }) => {
  const style = STATUS_STYLES[status] || {
    bg: '#f8fafc',
    border: '#cbd5e1',
    color: '#475569',
  };

  return (
    <Chip
      label={status}
      size="small"
      sx={{
        bgcolor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        fontWeight: 600,
        fontSize: '0.75rem',
      }}
    />
  );
};

export default StatusBadge;
