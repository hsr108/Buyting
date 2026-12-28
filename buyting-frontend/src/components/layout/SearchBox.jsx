import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import SuggestionList from './SuggestionList';
import useSuggestions from '../../hooks/useSuggestions';

export default function SearchBox() {
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const suggestions = useSuggestions(text);
  const navigate = useNavigate();

  const search = (query) => {
    setText('');
    setIsOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query)}`);
  };

  const submit = (event) => {
    event.preventDefault();
    if (text.trim()) search(text.trim());
  };

  const closeWhenFocusLeaves = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  };

  return (
    <form role="search" className="relative" onSubmit={submit} onBlur={closeWhenFocusLeaves}>
      <Search size={18} className="absolute top-3.5 left-4 text-ink-soft" aria-hidden="true" />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        className="field rounded-full pl-11"
        value={text}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
        onChange={(event) => {
          setText(event.target.value);
          setIsOpen(true);
        }}
      />
      {isOpen && suggestions.length > 0 && <SuggestionList suggestions={suggestions} onPick={search} />}
    </form>
  );
}
