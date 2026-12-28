import MenuIcon from '@mui/icons-material/Menu';
import { Box, IconButton } from '@mui/material';
import Logo from '../ui/Logo';

const barStyle = {
  display: { xs: 'flex', md: 'none' },
  justifyContent: 'space-between',
  alignItems: 'center',
  position: 'sticky',
  top: 12,
  zIndex: 10,
  borderRadius: '999px',
  py: 0.75,
  pl: 2,
  pr: 1,
};

export default function MobileBar({ onOpen }) {
  return (
    <Box className="glass" sx={barStyle}>
      <Logo />
      <IconButton aria-label="Open menu" color="primary" onClick={onOpen}>
        <MenuIcon />
      </IconButton>
    </Box>
  );
}
