import { useState } from 'react';
import useForm from '../../hooks/useForm';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

const EMPTY = { currentPassword: '', newPassword: '', repeated: '' };

export default function PasswordForm() {
  const { values, setValues, onChange } = useForm(EMPTY);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const { currentPassword, newPassword, repeated } = values;
    if (newPassword !== repeated) {
      setError('The two new passwords are not the same.');
      return;
    }
    const result = await attempt(() => api.patch('/user/change-password', { currentPassword, newPassword }));
    setError(result.error === 'Invalid value' ? 'The new password does not follow the rules above.' : result.error || '');
    if (!result.success) return;
    setValues(EMPTY);
    showToast('Your password is changed.');
  };

  const field = (name) => ({ name, type: 'password', required: true, value: values[name], onChange });

  return (
    <form className="card space-y-4 p-6" onSubmit={submit}>
      <h2 className="text-xl font-bold">Change password</h2>
      <Field label="Current password" autoComplete="current-password" {...field('currentPassword')} />
      <Field label="New password" autoComplete="new-password" minLength={8} hint="8 or more characters with a capital letter, a small letter, a number and a symbol" {...field('newPassword')} />
      <Field label="New password again" autoComplete="new-password" {...field('repeated')} />
      <Notice>{error}</Notice>
      <button type="submit" className="btn btn-primary">
        Change password
      </button>
    </form>
  );
}
