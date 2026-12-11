import {
  DeleteOutlineRounded,
  ErrorOutlineRounded,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useTheme,
} from '@mui/material';
import { BLUE_PALETTE } from '../../theme';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
}

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
}: ConfirmDialogProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            bgcolor: isDark ? 'rgba(220, 38, 38, 0.16)' : '#FEF2F2',
            border: '1px solid #FECACA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#DC2626',
          }}
        >
          <ErrorOutlineRounded fontSize="small" />
        </Box>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, color: 'text.primary' }}
        >
          {title}
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Typography sx={{ color: 'text.secondary' }}>{message}</Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          variant="outlined"
          onClick={handleClose}
          disabled={loading}
          sx={{
            borderColor: isDark ? BLUE_PALETTE[600] : BLUE_PALETTE[300],
            color: isDark ? BLUE_PALETTE[200] : BLUE_PALETTE[700],
          }}
        >
          {cancelText}
        </Button>

        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteOutlineRounded fontSize="small" />}
          onClick={onConfirm}
          disabled={loading}
          sx={{
            bgcolor: '#DC2626',
            color: '#ffffff',
          }}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
