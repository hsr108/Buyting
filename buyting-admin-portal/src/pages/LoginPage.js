import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import Logo from '../components/ui/Logo';
import PasswordField from '../components/ui/PasswordField';
import useAuth from '../context/useAuth';
import useForm from '../hooks/useForm';

const cardStyle = { width: '100%', maxWidth: 400, p: 4, bgcolor: '#fff', border: 1, borderColor: 'divider', borderRadius: '24px' };

export default function LoginPage() {
  const { user, login } = useAuth();
  const { values, onChange } = useForm({ email: '', password: '' });
  const [state, setState] = useState({ busy: false, error: '' });

  if (user?.role === 'admin') return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setState({ busy: true, error: '' });
    const result = await login(values.email, values.password);
    if (!result.success) setState({ busy: false, error: result.error });
  };

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Stack component="form" onSubmit={submit} spacing={2.5} sx={cardStyle}>
        <Logo />
        <Typography variant="h1">Log in</Typography>
        <TextField label="Email" name="email" type="email" autoComplete="email" required value={values.email} onChange={onChange} />
        <PasswordField label="Password" name="password" autoComplete="current-password" required value={values.password} onChange={onChange} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <Button type="submit" variant="contained" disabled={state.busy}>
          {state.busy ? 'Logging in…' : 'Log in'}
        </Button>
      </Stack>
    </Box>
  );
}
