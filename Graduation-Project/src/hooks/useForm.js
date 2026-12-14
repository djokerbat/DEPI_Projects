import { useState } from 'react';

export default function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = ({ target }) => {
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setValues((current) => ({ ...current, [target.name]: value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = (onValid) => (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (!Object.keys(found).length) onValid(values);
  };

  return { values, errors, setValues, setErrors, handleChange, handleSubmit };
}
