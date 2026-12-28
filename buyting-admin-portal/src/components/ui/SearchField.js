import SearchIcon from '@mui/icons-material/Search';
import { InputAdornment, TextField } from '@mui/material';

export default function SearchField({ label, value, onChange }) {
  const startAdornment = (
    <InputAdornment position="start">
      <SearchIcon />
    </InputAdornment>
  );

  return (
    <TextField
      type="search"
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ maxWidth: 420, mb: 2, '& .MuiInputBase-root': { bgcolor: '#fff', borderRadius: 999 } }}
      slotProps={{ input: { startAdornment }, htmlInput: { 'aria-label': label } }}
    />
  );
}
