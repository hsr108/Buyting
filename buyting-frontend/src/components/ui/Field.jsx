import { useId } from 'react';
import PasswordInput from './PasswordInput';

export default function Field({ label, hint, className = '', ...inputProps }) {
  const id = useId();
  const Input = inputProps.type === 'password' ? PasswordInput : 'input';
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <Input id={id} className="field" aria-describedby={hint ? `${id}-hint` : undefined} {...inputProps} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}
