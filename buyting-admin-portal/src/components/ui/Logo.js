import { Box, Typography } from '@mui/material';

export default function Logo() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <img src="/favicon.svg" alt="" width={34} height={34} />
      <Typography component="span" variant="h2">
        Buyting <span style={{ fontWeight: 600, color: '#52606d' }}>Admin</span>
      </Typography>
    </Box>
  );
}
