import {
  Box,
  FormControl,
  FormHelperText,
  MenuItem,
  Select as MuiSelect,
  SelectChangeEvent,
  Typography,
  useTheme,
} from '@mui/material';
import { FocusEventHandler } from 'react';
import { BLUE_PALETTE } from '../../theme';
import type { SelectOption } from '../../types';

interface SelectProps {
  label?: string;
  name?: string;
  value?: string;
  onChange?: (event: SelectChangeEvent<string>) => void;
  onBlur?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  options?: SelectOption[];
  placeholder?: string;
  error?: boolean;
  helperText?: string | false;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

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
}: SelectProps) => {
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
            borderRadius: '6px',
            bgcolor: isDark ? BLUE_PALETTE[950] : '#ffffff',
            fontSize: '0.875rem',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200],
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? BLUE_PALETTE[400] : BLUE_PALETTE[500],
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: BLUE_PALETTE[400],
            },
          }}
          renderValue={(selected) => {
            if (!selected) {
              return (
                <Typography
                  component="span"
                  sx={{ color: BLUE_PALETTE[300], fontSize: '0.875rem' }}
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
