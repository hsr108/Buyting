import { Box, Paper, Typography } from '@mui/material';

export default function Panel({ title, note, action, children, sx }) {
  return (
    <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 }, minWidth: 0, ...sx }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h2">{title}</Typography>
          {note && (
            <Typography color="text.secondary" variant="body2">
              {note}
            </Typography>
          )}
        </Box>
        {action}
      </Box>
      {children}
    </Paper>
  );
}
