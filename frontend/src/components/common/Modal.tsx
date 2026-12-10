import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Breakpoint,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
    >
      <DialogTitle
        sx={{
          bgcolor: BLUE_PALETTE[50],
          color: BLUE_PALETTE[950],
          fontWeight: 700,
          borderBottom: `1px solid ${BLUE_PALETTE[100]}`,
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
            color: BLUE_PALETTE[800],
            '&:hover': {
              bgcolor: '#FEF2F2',
              color: '#DC2626',
            },
          }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: BLUE_PALETTE[100] }}>
        {children}
      </DialogContent>

      {actions && (
        <DialogActions sx={{ px: 3, py: 1.5, bgcolor: BLUE_PALETTE[50] }}>
          {actions}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default Modal;
