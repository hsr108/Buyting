import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button } from '@mui/material';
import CategoryForm from '../components/categories/CategoryForm';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import PageHeader from '../components/ui/PageHeader';
import useApi from '../hooks/useApi';
import api from '../services/api';
import showToast from '../utils/showToast';

export default function CategoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: categories, error, loading, reload } = useApi('/admin/categories');
  const [action, setAction] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const category = categories.find(({ _id }) => _id === id);
  if (id && !category) return <Alert severity="warning">This category does not exist.</Alert>;

  const leave = () => navigate('/categories');
  const finish = ({ message }) => {
    showToast(message);
    leave();
  };
  const askToDelete = () =>
    setAction({
      title: 'Delete this category?',
      text: `${category.name} will be deleted. This works only when it has no products and no child categories.`,
      button: 'Delete category',
      request: () => api.delete(`/admin/categories/${id}`),
      onDone: leave,
    });

  return (
    <>
      <PageHeader title={category?.name || 'New category'} back={{ to: '/categories', label: 'Categories' }}>
        {category && (
          <Button color="error" variant="outlined" onClick={askToDelete}>
            Delete category
          </Button>
        )}
      </PageHeader>
      <CategoryForm category={category} categories={categories} onSaved={finish} />
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </>
  );
}
