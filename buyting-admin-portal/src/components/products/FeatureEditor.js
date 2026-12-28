import EntryInput from './EntryInput';
import EntryList from './EntryList';
import Panel from '../ui/Panel';

export default function FeatureEditor({ value, onChange }) {
  const entries = value.map((text, index) => ({ key: index, text }));

  return (
    <Panel title="Features">
      <EntryInput labels={['Feature']} onAdd={(feature) => onChange([...value, feature])} />
      <EntryList entries={entries} onRemove={(key) => onChange(value.filter((_, index) => index !== key))} />
    </Panel>
  );
}
