import { useState } from 'react';

export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);

  const onChange = ({ target }) => {
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setValues((current) => ({ ...current, [target.name]: value }));
  };

  return { values, setValues, onChange };
}
