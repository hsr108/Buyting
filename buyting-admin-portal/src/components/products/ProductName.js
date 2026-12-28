import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Box, Link } from '@mui/material';
import productImage from '../../utils/productImage';

export default function ProductName({ product }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Avatar variant="rounded" src={productImage(product)} alt="" sx={{ width: 48, height: 48 }} />
      <Link component={RouterLink} to={`/products/${product._id}`} sx={{ fontWeight: 600 }}>
        {product.name}
      </Link>
    </Box>
  );
}
