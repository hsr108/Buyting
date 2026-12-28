import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Typography } from '@mui/material';
import Panel from '../ui/Panel';
import StockChip from '../ui/StockChip';

export default function LowStock({ products }) {
  return (
    <Panel title="Restock soon" note="The 5 lowest products with fewer than 10 left">
      {products.length === 0 && <Typography color="text.secondary">Every product has enough stock.</Typography>}
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {products.map((product) => (
          <Box component="li" key={product._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
            <Link component={RouterLink} to={`/products/${product._id}`} color="inherit" underline="hover" sx={{ fontWeight: 500 }}>
              {product.name}
            </Link>
            <StockChip stock={product.stock} />
          </Box>
        ))}
      </Box>
    </Panel>
  );
}
