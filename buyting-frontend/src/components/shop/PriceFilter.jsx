import Field from '../ui/Field';
import useForm from '../../hooks/useForm';

export default function PriceFilter({ minPrice, maxPrice, onApply }) {
  const { values, onChange } = useForm({ minPrice, maxPrice });

  const submit = (event) => {
    event.preventDefault();
    onApply(values);
  };

  return (
    <form onSubmit={submit}>
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-2 font-display text-lg font-bold">Price (₹)</legend>
        <Field label="From" name="minPrice" type="number" min="0" value={values.minPrice} onChange={onChange} />
        <Field label="To" name="maxPrice" type="number" min="0" value={values.maxPrice} onChange={onChange} />
        <button type="submit" className="btn btn-quiet col-span-2">
          Apply price
        </button>
      </fieldset>
    </form>
  );
}
