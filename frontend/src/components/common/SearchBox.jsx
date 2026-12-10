import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';

const SearchBox = ({
  value,
  onChange,
  placeholder = 'Search...',
  fullWidth = false
}) => {
  return (
    <TextField
      size="small"
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      fullWidth={fullWidth}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default SearchBox;
