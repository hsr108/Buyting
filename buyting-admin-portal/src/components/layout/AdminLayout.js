import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Drawer } from '@mui/material';
import MobileBar from './MobileBar';
import SideNav from './SideNav';
import Toaster from '../ui/Toaster';

const NAV_WIDTH = 244;
const navStyle = {
  display: { xs: 'none', md: 'block' },
  position: 'sticky',
  top: 12,
  flex: 'none',
  width: NAV_WIDTH,
  height: 'calc(100vh - 24px)',
  borderRadius: '28px',
};

export default function AdminLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Box sx={{ display: 'flex', gap: 3, p: 1.5, maxWidth: 1560, mx: 'auto' }}>
      <Box component="aside" className="glass" sx={navStyle}>
        <SideNav />
      </Box>
      <Drawer open={isOpen} onClose={() => setIsOpen(false)} slotProps={{ paper: { sx: { width: NAV_WIDTH } } }}>
        <SideNav />
      </Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <MobileBar onOpen={() => setIsOpen(true)} />
        <Box component="main" sx={{ py: { xs: 3, md: 2.5 }, px: { xs: 0.5, md: 1 } }}>
          <Outlet />
        </Box>
      </Box>
      <Toaster />
    </Box>
  );
}
