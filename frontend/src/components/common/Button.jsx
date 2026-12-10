import Button from '@mui/material/Button';

const CustomButton = ({
  children,
  variant = 'contained',
  color = 'primary',
  type = 'button',
  size = 'medium',
  disabled = false,
  loading = false,
  startIcon,
  onClick,
  fullWidth = false,
  sx = {},
  ...restProps
}) => {
  
  const isDisabled = disabled || loading;
  return (
    <Button
      variant={variant}
      color={color}
      type={type}
      size={size}
      disabled={isDisabled}
      startIcon={startIcon}
      onClick={onClick}
      fullWidth={fullWidth}
      sx={{
        borderRadius: 2,
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.875rem',
        px: 2.25,
        py: 0.9,
        boxShadow: 'none',
        '&:hover': {
          boxShadow: 'none',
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
