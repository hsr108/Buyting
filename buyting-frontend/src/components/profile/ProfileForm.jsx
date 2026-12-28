import { useState } from 'react';
import useAuth from '../../context/useAuth';
import useForm from '../../hooks/useForm';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function ProfileForm() {
  const { user, refreshUserProfile } = useAuth();
  const { values, onChange } = useForm({ name: user.name, phone: user.phone || '' });
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const result = await attempt(() => api.put('/user/profile', { name: values.name, phone: values.phone || undefined }));
    setError(result.error || '');
    if (!result.success) return;
    await refreshUserProfile();
    showToast('Your details are saved.');
  };

  return (
    <form className="card space-y-4 p-6" onSubmit={submit}>
      <h2 className="text-xl font-bold">Your details</h2>
      <Field label="Email" value={user.email} readOnly />
      <Field label="Name" name="name" required minLength={2} maxLength={50} autoComplete="name" value={values.name} onChange={onChange} />
      <Field label="Phone" name="phone" type="tel" pattern="[0-9]{10}" title="10 digits" hint="10 digits, no country code" autoComplete="tel-national" value={values.phone} onChange={onChange} />
      <Notice>{error}</Notice>
      <button type="submit" className="btn btn-primary">
        Save details
      </button>
    </form>
  );
}
