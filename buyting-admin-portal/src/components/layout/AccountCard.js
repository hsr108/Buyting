import LogoutIcon from '@mui/icons-material/Logout';
import { Avatar, Box, IconButton, Tooltip, Typography } from '@mui/material';
import useAuth from '../../context/useAuth';

export default function AccountCard() {
  const { user, logout } = useAuth();

  return (
    <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 1.25, px: 0.5 }}>
      <Avatar src={user.avatar} alt="" sx={{ bgcolor: 'secondary.main', color: 'primary.main', fontWeight: 700 }}>
        {user.name[0]}
      </Avatar>
      <Typography noWrap sx={{ flex: 1, fontWeight: 600 }}>
        {user.name}
      </Typography>
      <Tooltip title="Log out">
        <IconButton aria-label="Log out" color="primary" onClick={logout}>
          <LogoutIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
