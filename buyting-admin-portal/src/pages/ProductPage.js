import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@mui/material';
import EditProduct from '../components/products/EditProduct';
import ProductForm from '../components/products/ProductForm';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import PageHeader from '../components/ui/PageHeader';
import useApi from '../hooks/useApi';
import api from '../services/api';
import showToast from '../utils/showToast';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: categories, error, loading, reload } = useApi('/admin/categories');
  const [action, setAction] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const leave = () => navigate('/products');
  const finish = ({ message, data }) => {
    showToast(message, data.lostPictures ? 'bad' : 'good');
    leave();
  };
  const askToDelete = () =>
    setAction({
      title: 'Delete this product?',
      text: 'It will disappear from the shop and from this list. Old orders keep it.',
      button: 'Delete product',
      request: () => api.delete(`/admin/products/${id}`),
      onDone: leave,
    });

  return (
    <>
      <PageHeader title={id ? 'Edit product' : 'New product'} back={{ to: '/products', label: 'Products' }}>
        {id && (
          <Button color="error" variant="outlined" onClick={askToDelete}>
            Delete product
          </Button>
        )}
      </PageHeader>
      {id ? <EditProduct id={id} categories={categories} onSaved={finish} /> : <ProductForm categories={categories} onSaved={finish} />}
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </>
  );
}
