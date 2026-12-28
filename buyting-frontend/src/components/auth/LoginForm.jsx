import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../context/useAuth';
import useForm from '../../hooks/useForm';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function LoginForm() {
  const { login } = useAuth();
  const { values, onChange } = useForm({ email: '', password: '' });
  const [state, setState] = useState({ busy: false, error: '' });
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setState({ busy: true, error: '' });
    const result = await login(values.email, values.password);
    if (result.success) navigate(location.state?.from || '/', { replace: true });
    else setState({ busy: false, error: result.error });
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <Field label="Email" name="email" type="email" required autoComplete="email" value={values.email} onChange={onChange} />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" value={values.password} onChange={onChange} />
      <Notice>{state.error}</Notice>
      <button type="submit" className="btn btn-primary w-full" disabled={state.busy}>
        {state.busy ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  );
}
