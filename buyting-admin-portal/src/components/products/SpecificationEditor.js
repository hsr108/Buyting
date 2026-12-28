import EntryInput from './EntryInput';
import EntryList from './EntryList';
import Panel from '../ui/Panel';

export default function SpecificationEditor({ value, onChange }) {
  const pairs = Object.entries(value);
  const remove = (key) => onChange(Object.fromEntries(pairs.filter(([name]) => name !== key)));

  return (
    <Panel title="Details" note="For example, Material: Cotton">
      <EntryInput labels={['Name', 'Value']} onAdd={(name, text) => onChange({ ...value, [name]: text })} />
      <EntryList entries={pairs.map(([name, text]) => ({ key: name, text: `${name}: ${text}` }))} onRemove={remove} />
    </Panel>
  );
}
