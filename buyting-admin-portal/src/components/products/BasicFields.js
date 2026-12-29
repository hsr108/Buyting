import { Box, MenuItem, Stack, TextField } from '@mui/material';
import Panel from '../ui/Panel';

export default function BasicFields({ values, onChange, categories }) {
  const field = (name) => ({ name, value: values[name], onChange, required: true });

  return (
    <Panel title="Basics">
      <Stack spacing={2.5}>
        <TextField label="Name" {...field('name')} slotProps={{ htmlInput: { minLength: 2, maxLength: 100 } }} />
        <TextField label="Description" multiline minRows={4} {...field('description')} />
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
          <TextField label="Price (₹)" type="number" {...field('price')} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />
          <TextField label="Discount (%)" type="number" {...field('discountPercentage')} slotProps={{ htmlInput: { min: 0, max: 100, step: 1 } }} />
          <TextField label="Stock" type="number" {...field('stock')} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
        </Box>
        <TextField select label="Category" {...field('category')} helperText={categories.length ? '' : 'Add a category first.'}>
          {categories.map(({ _id, name }) => (
            <MenuItem key={_id} value={_id}>
              {name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </Panel>
  );
}
