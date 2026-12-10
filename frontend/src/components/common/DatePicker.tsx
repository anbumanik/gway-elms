import { Box, Typography } from '@mui/material';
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
            color: BLUE_PALETTE[900],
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
            borderRadius: 2,
            bgcolor: '#ffffff',
            fontSize: '0.875rem',
            '& fieldset': {
              borderColor: BLUE_PALETTE[200],
            },
            '&:hover fieldset': {
              borderColor: BLUE_PALETTE[500],
            },
            '&.Mui-focused fieldset': {
              borderColor: BLUE_PALETTE[500],
            },
          },
        }}
        {...restProps}
      />
    </Box>
  );
};

export default DatePicker;
