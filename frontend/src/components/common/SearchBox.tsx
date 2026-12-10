import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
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
  return (
    <TextField
      size="small"
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      fullWidth={fullWidth}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          bgcolor: '#ffffff',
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
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon sx={{ color: BLUE_PALETTE[600] }} />
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default SearchBox;
