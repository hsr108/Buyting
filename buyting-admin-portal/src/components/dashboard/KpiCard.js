import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Paper, Typography } from '@mui/material';

export default function KpiCard({ label, value, note, alert = false, to, linkText }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderColor: alert ? 'warning.main' : 'divider' }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography variant="h1" component="p" sx={{ my: 0.5, fontVariantNumeric: 'tabular-nums', color: alert ? 'warning.main' : 'text.primary' }}>
        {value}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {note}
        </Typography>
        {to && (
          <Link component={RouterLink} to={to} variant="body2" sx={{ fontWeight: 600 }}>
            {linkText}
          </Link>
        )}
      </Box>
    </Paper>
  );
}
