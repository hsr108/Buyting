import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { Box, IconButton } from '@mui/material';

// entries: [{ key, text }]
export default function EntryList({ entries, onRemove }) {
  return (
    <Box component="ul" sx={{ m: 0, mt: 1, p: 0, listStyle: 'none' }}>
      {entries.map(({ key, text }) => (
        <Box component="li" key={key} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, borderBottom: 1, borderColor: 'divider', py: 0.5 }}>
          <span>{text}</span>
          <IconButton color="error" aria-label={`Remove ${text}`} onClick={() => onRemove(key)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}
    </Box>
  );
}
