import { Chip } from '@mui/material';

export default function StockChip({ stock }) {
  if (stock < 1) return <Chip size="small" color="error" label="Sold out" />;
  if (stock <= 10) return <Chip size="small" variant="outlined" color="warning" label={`${stock} left`} />;
  return <Chip size="small" variant="outlined" color="success" label={`${stock} in stock`} />;
}
