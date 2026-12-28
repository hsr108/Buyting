import { useState } from 'react';
import { Box, Button, TextField } from '@mui/material';

// One or two text boxes with an Add button. It is not a <form>, because it sits inside one.
export default function EntryInput({ labels, onAdd }) {
  const [texts, setTexts] = useState(labels.map(() => ''));
  const isReady = texts.every((text) => text.trim());

  const add = () => {
    if (!isReady) return;
    onAdd(...texts.map((text) => text.trim()));
    setTexts(labels.map(() => ''));
  };

  const addOnEnter = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add();
  };

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {labels.map((label, index) => (
        <TextField key={label} label={label} value={texts[index]} onKeyDown={addOnEnter} onChange={(event) => setTexts(texts.map((text, i) => (i === index ? event.target.value : text)))} />
      ))}
      <Button variant="outlined" disabled={!isReady} onClick={add} sx={{ flex: 'none' }}>
        Add
      </Button>
    </Box>
  );
}
