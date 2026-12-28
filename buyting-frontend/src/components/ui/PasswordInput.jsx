import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput(inputProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input {...inputProps} type={visible ? 'text' : 'password'} className="field pr-12" />
      <button type="button" className="icon-btn absolute right-0 top-0" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
        <Icon size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
