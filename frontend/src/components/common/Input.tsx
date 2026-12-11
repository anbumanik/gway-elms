import { Box, Typography, useTheme } from '@mui/material';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { ChangeEvent, InputHTMLAttributes } from 'react';
import { BLUE_PALETTE } from '../../theme';

interface InputProps extends Omit<TextFieldProps, 'error' | 'helperText'> {
  label?: string;
  name?: string;
  value?: string | number;
  error?: boolean;
  helperText?: string | false;
  required?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  lettersOnly?: boolean;
  numbersOnly?: boolean;
  maxLength?: number;
  InputProps?: Record<string, unknown>;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

const Input = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  error = false,
  helperText = '',
  required = false,
  fullWidth = true,
  disabled = false,
  lettersOnly = false,
  numbersOnly = false,
  maxLength,
  InputProps,
  inputProps = {},
  slotProps,
  sx = {},
  ...restProps
}: InputProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (lettersOnly) {
      event.target.value = event.target.value.replace(/[^A-Za-z\s]/g, '');
    } else if (numbersOnly) {
      event.target.value = event.target.value.replace(/[^0-9]/g, '');
    }

    if (maxLength && event.target.value.length > maxLength) {
      event.target.value = event.target.value.slice(0, maxLength);
    }

    if (onChange) {
      onChange(event);
    }
  };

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
        value={value ?? ''}
        onChange={handleInputChange}
        onBlur={onBlur}
        type={type}
        placeholder={
          placeholder || (label ? `Enter ${label.toLowerCase()}` : '')
        }
        error={Boolean(error)}
        helperText={helperText || undefined}
        fullWidth={fullWidth}
        disabled={disabled}
        size="small"
        slotProps={{
          ...slotProps,
          input: slotProps?.input ?? InputProps,
          htmlInput: {
            maxLength,
            inputMode: numbersOnly ? 'numeric' : undefined,
            ...inputProps,
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '6px',
            bgcolor: isDark ? BLUE_PALETTE[950] : '#ffffff',
            fontSize: '0.875rem',
            '& fieldset': {
              borderColor: isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200],
            },
            '&:hover fieldset': {
              borderColor: isDark ? BLUE_PALETTE[400] : BLUE_PALETTE[500],
            },
            '&.Mui-focused fieldset': {
              borderColor: BLUE_PALETTE[400],
            },
            '&.Mui-disabled': {
              bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
            },
            '&.Mui-disabled .MuiOutlinedInput-input, & .MuiInputBase-input.Mui-disabled, & input:disabled':
              {
                color: `${isDark ? '#E5F0FF' : '#000000'} !important`,
                WebkitTextFillColor: `${isDark ? '#E5F0FF' : '#000000'} !important`,
                fontWeight: 500,
                opacity: 1,
              },
          },
          ...sx,
        }}
        {...restProps}
      />
    </Box>
  );
};

export default Input;
