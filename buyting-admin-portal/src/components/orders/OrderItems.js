import { Avatar, Box, Typography } from '@mui/material';
import Panel from '../ui/Panel';
import formatPrice from '../../utils/formatPrice';
import productImage from '../../utils/productImage';

export default function OrderItems({ order }) {
  const totals = [
    ['Items', order.subtotal],
    ['Delivery', order.shipping],
    ['Tax', order.tax],
    ['Discount', -order.discount],
  ];

  return (
    <Panel title="Items">
      {order.items.map(({ product, quantity, price }, index) => (
        <Box key={product?._id || index} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
          <Avatar variant="rounded" src={productImage(product)} alt="" sx={{ width: 52, height: 52 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 500 }}>{product?.name || 'Deleted product'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {quantity} × {formatPrice(price)}
            </Typography>
          </Box>
          <Typography sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatPrice(quantity * price)}</Typography>
        </Box>
      ))}
      <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 1.5, display: 'grid', gap: 0.75 }}>
        {totals.map(([label, amount]) => (
          <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', color: 'text.secondary' }}>
            <span>{label}</span>
            <span>{formatPrice(amount)}</span>
          </Box>
        ))}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </Box>
      </Box>
    </Panel>
  );
}
