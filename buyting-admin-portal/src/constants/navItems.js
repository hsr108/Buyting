import CategoryIcon from '@mui/icons-material/CategoryOutlined';
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import OrdersIcon from '@mui/icons-material/ReceiptLongOutlined';
import PeopleIcon from '@mui/icons-material/PeopleAltOutlined';
import ProductsIcon from '@mui/icons-material/Inventory2Outlined';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/orders', label: 'Orders', Icon: OrdersIcon },
  { to: '/products', label: 'Products', Icon: ProductsIcon },
  { to: '/categories', label: 'Categories', Icon: CategoryIcon },
  { to: '/users', label: 'Users', Icon: PeopleIcon },
];

export default navItems;
