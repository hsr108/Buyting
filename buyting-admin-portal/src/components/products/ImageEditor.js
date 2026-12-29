import CloseIcon from '@mui/icons-material/Close';
import UploadIcon from '@mui/icons-material/UploadOutlined';
import { Alert, Box, Button, IconButton } from '@mui/material';
import EntryInput from './EntryInput';
import Panel from '../ui/Panel';

export default function ImageEditor({ images: { pictures, free, error, add, addUrl } }) {
  const upload = (
    <Button component="label" variant="outlined" startIcon={<UploadIcon />} disabled={free < 1} sx={{ flex: 'none' }}>
      Add pictures
      <input type="file" accept="image/*" multiple hidden onChange={add} />
    </Button>
  );

  return (
    <Panel title="Pictures" note="Up to 5. The first one is the main picture." action={upload}>
      {free > 0 && <EntryInput labels={['Or paste a picture address (https://…)']} onAdd={addUrl} />}
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'grid', gap: 1.5, mt: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
        {pictures.map(({ url, remove }, index) => (
          <Box key={url} sx={{ position: 'relative', aspectRatio: '1', borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.default' }}>
            <img src={url} alt={`Product, number ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <IconButton aria-label={`Remove picture ${index + 1}`} className="glass" onClick={remove} sx={{ position: 'absolute', top: 6, right: 6 }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
    </Panel>
  );
}
