import { useState } from 'react';
import { Alert, Box, Button, Stack } from '@mui/material';
import BasicFields from './BasicFields';
import FeatureEditor from './FeatureEditor';
import ImageEditor from './ImageEditor';
import OptionEditor from './OptionEditor';
import SpecificationEditor from './SpecificationEditor';
import useForm from '../../hooks/useForm';
import useProductImages from '../../hooks/useProductImages';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import toProductBody from '../../utils/toProductBody';
import toProductForm from '../../utils/toProductForm';

export default function ProductForm({ product, categories, onSaved }) {
  const { values, setValues, onChange } = useForm(toProductForm(product));
  const images = useProductImages(product?.images);
  const [state, setState] = useState({ busy: false, error: '' });
  const editor = (name) => ({ value: values[name], onChange: (next) => setValues({ ...values, [name]: next }) });

  const submit = async (event) => {
    event.preventDefault();
    setState({ busy: true, error: '' });
    const body = toProductBody(values, images.added, images.removed);
    const result = await attempt(() => (product ? api.put(`/admin/products/${product._id}`, body) : api.post('/admin/products', body)));
    // 409: the admin changed the stock, but it also changed in the shop. Show the new number and let the admin decide.
    if (result.status === 409) {
      const { data: fresh } = await attempt(() => api.get(`/admin/products/${product._id}`));
      if (fresh) {
        setValues((current) => ({ ...current, stockWas: fresh.stock }));
        result.error += ` It is now ${fresh.stock}. Check the number you entered and save again.`;
      }
    }
    setState({ busy: false, error: result.error || '' });
    if (result.success) onSaved(result);
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.5fr) minmax(0, 1fr)' } }}>
      <Stack spacing={2}>
        <BasicFields values={values} onChange={onChange} categories={categories} />
        <ImageEditor images={images} />
      </Stack>
      <Stack spacing={2}>
        <FeatureEditor {...editor('features')} />
        <SpecificationEditor {...editor('specifications')} />
        <OptionEditor {...editor('customizationOptions')} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <Button type="submit" size="large" variant="contained" disabled={state.busy}>
          {state.busy ? 'Saving…' : 'Save product'}
        </Button>
      </Stack>
    </Box>
  );
}
