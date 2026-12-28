import { useState } from 'react';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import { IconButton, InputAdornment, TextField } from '@mui/material';

export default function PasswordField(fieldProps) {
  const [visible, setVisible] = useState(false);
  const button = (
    <InputAdornment position="end">
      <IconButton edge="end" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
        {visible ? <VisibilityOffIcon /> : <VisibilityIcon />}
      </IconButton>
    </InputAdornment>
  );

  return <TextField {...fieldProps} type={visible ? 'text' : 'password'} slotProps={{ input: { endAdornment: button } }} />;
}
