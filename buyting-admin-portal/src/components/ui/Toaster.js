import { useEffect, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

export default function Toaster() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const show = ({ detail }) => setToast(detail);
    window.addEventListener('toast', show);
    return () => window.removeEventListener('toast', show);
  }, []);

  if (!toast) return null;
  return (
    <Snackbar open autoHideDuration={4000} onClose={(event, reason) => reason !== 'clickaway' && setToast(null)}>
      <Alert variant="filled" severity={toast.tone === 'bad' ? 'error' : 'success'} onClose={() => setToast(null)}>
        {toast.message}
      </Alert>
    </Snackbar>
  );
}
