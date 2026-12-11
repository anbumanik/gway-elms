import { Box, Typography, useTheme } from '@mui/material';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { BLUE_PALETTE } from '../../theme';

interface DatePickerProps
  extends Omit<TextFieldProps, 'error' | 'helperText' | 'type'> {
  label?: string;
  name?: string;
  value?: string;
  error?: boolean;
  helperText?: string | false;
  required?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
}

const DatePicker = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error = false,
  helperText = '',
  required = false,
  fullWidth = true,
  disabled = false,
  minDate,
  maxDate,
  ...restProps
}: DatePickerProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
      {label && (
        <Typography
          component="label"
          htmlFor={name}
          sx={{
            display: 'block',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'text.primary',
            mb: 0.6,
          }}
        >
          {label}
          {required && (
            <Box component="span" sx={{ color: '#DC2626', ml: 0.4 }}>
              *
            </Box>
          )}
        </Typography>
      )}

      <TextField
        id={name}
        name={name}
        type="date"
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        error={Boolean(error)}
        helperText={helperText || undefined}
        fullWidth={fullWidth}
        disabled={disabled}
        size="small"
        slotProps={{
          htmlInput: {
            min: minDate,
            max: maxDate,
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '6px',
            bgcolor: isDark ? BLUE_PALETTE[950] : '#ffffff',
            fontSize: '0.875rem',
            colorScheme: isDark ? 'dark' : 'light',
            '& fieldset': {
              borderColor: isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200],
            },
            '&:hover fieldset': {
              borderColor: isDark ? BLUE_PALETTE[400] : BLUE_PALETTE[500],
            },
            '&.Mui-focused fieldset': {
              borderColor: BLUE_PALETTE[400],
            },
          },
        }}
        {...restProps}
      />
    </Box>
  );
};

export default DatePicker;
