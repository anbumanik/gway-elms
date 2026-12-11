import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useTheme } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { ChangeEvent } from 'react';
import { BLUE_PALETTE } from '../../theme';

interface SearchBoxProps {
  value?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  fullWidth?: boolean;
}

const SearchBox = ({
  value,
  onChange,
  placeholder = 'Search...',
  fullWidth = false,
}: SearchBoxProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <TextField
      size="small"
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      fullWidth={fullWidth}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: '6px',
          bgcolor: isDark ? BLUE_PALETTE[950] : '#ffffff',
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
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon
                sx={{ color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600] }}
              />
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default SearchBox;
