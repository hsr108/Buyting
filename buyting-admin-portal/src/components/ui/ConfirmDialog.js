import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';

// action: { title, text, button, color, request, onDone }. Null means closed.
export default function ConfirmDialog({ action, onClose }) {
  const [state, setState] = useState({ busy: false, error: '' });

  const close = () => {
    setState({ busy: false, error: '' });
    onClose();
  };

  const confirm = async () => {
    setState({ busy: true, error: '' });
    const result = await attempt(action.request);
    if (!result.success) {
      setState({ busy: false, error: result.error });
      return;
    }
    showToast(result.message);
    close();
    action.onDone();
  };

  if (!action) return null;
  return (
    <Dialog open onClose={close} aria-labelledby="confirm-title">
      <DialogTitle id="confirm-title">{action.title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{action.text}</DialogContentText>
        {state.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {state.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Go back</Button>
        <Button variant="contained" color={action.color || 'error'} disabled={state.busy} onClick={confirm}>
          {action.button}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
