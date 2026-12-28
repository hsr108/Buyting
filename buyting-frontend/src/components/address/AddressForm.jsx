import { useState } from 'react';
import emptyAddress from '../../constants/emptyAddress';
import useForm from '../../hooks/useForm';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function AddressForm({ address = emptyAddress, onSave, onClose }) {
  const { values, onChange } = useForm(address);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const result = await onSave(values);
    if (result.success) onClose();
    else setError(result.error);
  };

  const field = (name) => ({ name, value: values[name], onChange, required: true });

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <Field label="Name of this address" placeholder="Home, Work" {...field('label')} />
      <Field label="PIN code" inputMode="numeric" pattern="[0-9]{6}" title="6 digits" autoComplete="postal-code" {...field('postalCode')} />
      <Field label="Street address" className="sm:col-span-2" autoComplete="street-address" {...field('street')} />
      <Field label="City" autoComplete="address-level2" {...field('city')} />
      <Field label="State" autoComplete="address-level1" {...field('state')} />
      <label className="flex min-h-11 items-center gap-3 font-medium sm:col-span-2">
        <input type="checkbox" name="isDefault" className="size-5 accent-ink" checked={values.isDefault} onChange={onChange} />
        Use as my default address
      </label>
      <div className="space-y-3 sm:col-span-2">
        <Notice>{error}</Notice>
        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary">
            Save address
          </button>
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
