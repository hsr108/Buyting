import useApi from '../../hooks/useApi';
import flattenCategories from '../../utils/flattenCategories';

export default function CategoryFilter({ value, onChange }) {
  const { data } = useApi('/public/categories');
  const options = [{ _id: '', name: 'All categories', depth: 0 }, ...flattenCategories(data || [])];

  return (
    <fieldset>
      <legend className="mb-2 font-display text-lg font-bold">Category</legend>
      {options.map(({ _id, name, depth }) => (
        <label key={_id} style={{ marginLeft: `${depth}rem` }} className="flex min-h-10 cursor-pointer items-center gap-3">
          <input type="radio" name="category" className="size-5 accent-ink" checked={value === _id} onChange={() => onChange(_id)} />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
