import { Box, Typography } from '@mui/material';
import TextField from '@mui/material/TextField';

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
}) => {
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
        type="date"
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        error={Boolean(error)}
        helperText={helperText}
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
          },
        }}
        {...restProps}
      />
    </Box>
  );
};

export default DatePicker;
