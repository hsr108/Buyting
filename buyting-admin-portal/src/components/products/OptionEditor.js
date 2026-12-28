import EntryInput from './EntryInput';
import EntryList from './EntryList';
import Panel from '../ui/Panel';

export default function OptionEditor({ value, onChange }) {
  const entries = value.map(({ name, options }, index) => ({ key: index, text: `${name}: ${options.join(', ')}` }));

  const add = (name, list) => {
    const options = list.split(',').map((option) => option.trim()).filter(Boolean);
    if (options.length) onChange([...value, { name, options }]);
  };

  return (
    <Panel title="Options" note="For example, Size: Small, Medium, Large">
      <EntryInput labels={['Name', 'Choices, with commas']} onAdd={add} />
      <EntryList entries={entries} onRemove={(key) => onChange(value.filter((_, index) => index !== key))} />
    </Panel>
  );
}
