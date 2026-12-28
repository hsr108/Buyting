import { useState } from 'react';
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material';
import Panel from '../ui/Panel';
import useForm from '../../hooks/useForm';
import api from '../../services/api';
import attempt from '../../utils/attempt';

export default function CategoryForm({ category, categories, onSaved }) {
  const { values, onChange } = useForm({
    name: category?.name || '',
    description: category?.description || '',
    parentCategory: category?.parentCategory?._id || '',
  });
  const [state, setState] = useState({ busy: false, error: '' });
  const parents = categories.filter(({ _id }) => _id !== category?._id);

  const submit = async (event) => {
    event.preventDefault();
    setState({ busy: true, error: '' });
    const body = { ...values, parentCategory: values.parentCategory || null };
    const result = await attempt(() => (category ? api.put(`/admin/categories/${category._id}`, body) : api.post('/admin/categories', body)));
    setState({ busy: false, error: result.error || '' });
    if (result.success) onSaved(result);
  };

  return (
    <Panel title="Category details" sx={{ maxWidth: 640 }}>
      <Stack component="form" spacing={2.5} onSubmit={submit}>
        <TextField label="Name" name="name" required value={values.name} onChange={onChange} slotProps={{ htmlInput: { minLength: 2, maxLength: 50 } }} />
        <TextField label="Description" name="description" multiline minRows={3} value={values.description} onChange={onChange} />
        <TextField select label="Parent category" name="parentCategory" value={values.parentCategory} onChange={onChange}>
          <MenuItem value="">No parent</MenuItem>
          {parents.map(({ _id, name }) => (
            <MenuItem key={_id} value={_id}>
              {name}
            </MenuItem>
          ))}
        </TextField>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <Button type="submit" variant="contained" disabled={state.busy} sx={{ alignSelf: 'flex-start' }}>
          Save category
        </Button>
      </Stack>
    </Panel>
  );
}
