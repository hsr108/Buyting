import { Alert, Button } from '@mui/material';

export default function ErrorState({ message, onRetry }) {
  const retry = (
    <Button color="error" onClick={onRetry}>
      Try again
    </Button>
  );

  return (
    <Alert severity="error" variant="outlined" sx={{ bgcolor: '#fff', mb: 2 }} action={retry}>
      {message}
    </Alert>
  );
}
