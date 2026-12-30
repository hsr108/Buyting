import { useState } from 'react';
import LogoutIcon from '@mui/icons-material/Logout';
import { Avatar, Box, IconButton, Tooltip, Typography } from '@mui/material';
import useAuth from '../../context/useAuth';
import ConfirmDialog from '../ui/ConfirmDialog';

export default function AccountCard() {
  const { user, logout } = useAuth();
  const [action, setAction] = useState(null);

  const leave = {
    title: 'Log out?',
    text: 'You will need your password to come back.',
    button: 'Log out',
    request: async () => {
      await logout();
      return { data: { message: 'You are logged out.' } };
    },
    onDone: () => {},
  };

  return (
    <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 1.25, px: 0.5 }}>
      <Avatar src={user.avatar} alt="" sx={{ bgcolor: 'secondary.main', color: 'primary.main', fontWeight: 700 }}>
        {user.name[0]}
      </Avatar>
      <Typography noWrap sx={{ flex: 1, fontWeight: 600 }}>
        {user.name}
      </Typography>
      <Tooltip title="Log out">
        <IconButton aria-label="Log out" color="primary" onClick={() => setAction(leave)}>
          <LogoutIcon />
        </IconButton>
      </Tooltip>
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </Box>
  );
}
