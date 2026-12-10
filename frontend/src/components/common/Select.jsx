import {Box,Typography,FormControl,Select as MuiSelect,MenuItem,FormHelperText,} from '@mui/material';

const Select = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  options = [],
  placeholder = 'Select an option',
  error = false,
  helperText = '',
  required = false,
  disabled = false,
  fullWidth = true,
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

      <FormControl
        fullWidth={fullWidth}
        size="small"
        error={Boolean(error)}
        disabled={disabled}
      >
        <MuiSelect
          id={name}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          onBlur={onBlur}
          displayEmpty
          sx={{
            borderRadius: 2,
            bgcolor: '#ffffff',
            fontSize: '0.875rem',
          }}
          renderValue={(selected) => {
            if (!selected) {
              return (
                <Typography
                  component="span"
                  sx={{ color: '#94a3b8', fontSize: '0.875rem' }}
                >
                  {placeholder}
                </Typography>
              );
            }
            const match = options.find((opt) => opt.value === selected);
            return match ? match.label : selected;
          }}
        >
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </MuiSelect>

        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    </Box>
  );
};

export default Select;
