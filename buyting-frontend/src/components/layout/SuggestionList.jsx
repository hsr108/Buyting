export default function SuggestionList({ suggestions, onPick }) {
  return (
    <ul className="popover absolute inset-x-0 top-full z-50 mt-2 overflow-hidden p-1.5">
      {suggestions.map(({ name, type }) => (
        <li key={name}>
          <button type="button" className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-canvas" onClick={() => onPick(name)}>
            {name}
            <span className="text-sm text-ink-soft">{type}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
