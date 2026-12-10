import Button, { ButtonProps } from '@mui/material/Button';
import { BLUE_PALETTE } from '../../theme';

interface CustomButtonProps extends Omit<ButtonProps, 'loading'> {
  loading?: boolean;
}

const CustomButton = ({
  children,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  sx = {},
  ...restProps
}: CustomButtonProps) => {
  const isError = color === 'error';

  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
      sx={{
        borderRadius: '6px',
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.875rem',
        px: 2.25,
        py: 0.9,
        boxShadow: 'none',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        ...(variant === 'contained' &&
          !isError && {
            bgcolor: BLUE_PALETTE[500],
            color: '#ffffff',
          }),
        ...(variant === 'outlined' &&
          !isError && {
            borderColor: BLUE_PALETTE[400],
            color: BLUE_PALETTE[600],
          }),
        ...(variant === 'text' &&
          !isError && {
            color: BLUE_PALETTE[600],
          }),
        '&:hover:not(:disabled)': {
          transform: 'translate(2px, -3px)',
          px: 2.75,
          py: 1.05,
          bgcolor: isError ? '#B91C1C' : BLUE_PALETTE[600],
          color: '#ffffff',
          borderColor: isError ? '#B91C1C' : BLUE_PALETTE[600],
          boxShadow: isError
            ? '0 8px 18px rgba(220, 38, 38, 0.28)'
            : '0 8px 18px rgba(0, 102, 255, 0.28)',
        },
        ...sx,
      }}
      {...restProps}
    >
      {loading ? 'Loading...' : children}
    </Button>
  );
};

export default CustomButton;
