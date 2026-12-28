import { useState } from 'react';
import useAuth from '../../context/useAuth';
import useForm from '../../hooks/useForm';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function RegisterForm({ onRegistered }) {
  const { register } = useAuth();
  const { values, onChange } = useForm({ name: '', email: '', password: '' });
  const [state, setState] = useState({ busy: false, error: '' });

  const submit = async (event) => {
    event.preventDefault();
    setState({ busy: true, error: '' });
    const result = await register(values);
    if (result.success) onRegistered(values.email);
    else setState({ busy: false, error: result.error });
  };

  const field = (name) => ({ name, value: values[name], onChange, required: true });

  return (
    <form className="space-y-4" onSubmit={submit}>
      <Field label="Name" minLength={2} maxLength={50} autoComplete="name" {...field('name')} />
      <Field label="Email" type="email" autoComplete="email" {...field('email')} />
      <Field label="Password" type="password" minLength={8} autoComplete="new-password" hint="8 or more characters with a capital letter, a small letter, a number and a symbol" {...field('password')} />
      <Notice>{state.error}</Notice>
      <button type="submit" className="btn btn-primary w-full" disabled={state.busy}>
        {state.busy ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
