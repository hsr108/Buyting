import { NavLink } from 'react-router-dom';
import { Box, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import AccountCard from './AccountCard';
import Logo from '../ui/Logo';
import navItems from '../../constants/navItems';

const itemStyle = {
  borderRadius: '999px',
  color: 'text.primary',
  '& .MuiListItemIcon-root': { minWidth: 40, color: 'inherit' },
  '&.active, &.active:hover': { bgcolor: 'primary.main', color: '#fff' },
};

export default function SideNav() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
      <Box sx={{ px: 1, pt: 1, pb: 3 }}>
        <Logo />
      </Box>
      <List component="nav" aria-label="Main" disablePadding sx={{ display: 'grid', gap: 0.5 }}>
        {navItems.map(({ to, label, Icon }) => (
          <ListItemButton key={to} component={NavLink} to={to} sx={itemStyle}>
            <ListItemIcon>
              <Icon />
            </ListItemIcon>
            <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
          </ListItemButton>
        ))}
      </List>
      <AccountCard />
    </Box>
  );
}
