import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Breakpoint,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useTheme,
} from '@mui/material';
import { ReactNode } from 'react';
import { BLUE_PALETTE } from '../../theme';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  maxWidth?: Breakpoint | false;
  fullWidth?: boolean;
}

const Modal = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = 'sm',
  fullWidth = true,
}: ModalProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
    >
      <DialogTitle
        sx={{
          bgcolor: isDark ? BLUE_PALETTE[950] : BLUE_PALETTE[50],
          color: 'text.primary',
          fontWeight: 700,
          borderBottom: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100]}`,
        }}
      >
        {title}

        <IconButton
          aria-label="Close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'text.secondary',
            '&:hover': {
              bgcolor: '#FEF2F2',
              color: '#DC2626',
            },
          }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          bgcolor: 'background.paper',
          borderColor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100],
        }}
      >
        {children}
      </DialogContent>

      {actions && (
        <DialogActions
          sx={{
            px: 3,
            py: 1.5,
            bgcolor: isDark ? BLUE_PALETTE[950] : BLUE_PALETTE[50],
          }}
        >
          {actions}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default Modal;
