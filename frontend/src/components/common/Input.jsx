import { Box, Typography } from '@mui/material';
import TextField from '@mui/material/TextField';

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
  sx = {},
  ...restProps
}) => {
  const handleInputChange = (event) => {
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
            color: '#334155',
            mb: 0.6,
          }}
        >
          {label}
          {required && (
            <Box component="span" sx={{ color: '#dc2626', ml: 0.4 }}>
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
        placeholder={placeholder || (label ? `Enter ${label.toLowerCase()}` : '')}
        error={Boolean(error)}
        helperText={helperText}
        fullWidth={fullWidth}
        disabled={disabled}
        size="small"
        slotProps={{
          input: InputProps,
          htmlInput: {
            maxLength,
            inputMode: numbersOnly ? 'numeric' : undefined,
            ...inputProps,
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            bgcolor: '#ffffff',
            fontSize: '0.875rem',
            '&.Mui-disabled': {
              bgcolor: '#f8fafc',
            },
            '&.Mui-disabled .MuiOutlinedInput-input, & .MuiInputBase-input.Mui-disabled, & input:disabled': {
              color: '#000000 !important',
              WebkitTextFillColor: '#000000 !important',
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
