import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import OrderSummary from '../components/cart/OrderSummary';
import AddressPicker from '../components/checkout/AddressPicker';
import OrderDone from '../components/checkout/OrderDone';
import PaymentPicker from '../components/checkout/PaymentPicker';
import EmptyState from '../components/ui/EmptyState';
import Notice from '../components/ui/Notice';
import Spinner from '../components/ui/Spinner';
import useAuth from '../context/useAuth';
import useBag from '../context/useBag';
import useAddressBook from '../hooks/useAddressBook';
import usePlaceOrder from '../hooks/usePlaceOrder';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, loading } = useBag();
  const book = useAddressBook();
  const { placing, error, result, placeOrder } = usePlaceOrder();
  const [pickedId, setPickedId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');

  if (!user) return <Navigate to="/auth" state={{ from: '/checkout' }} replace />;
  if (result) return <OrderDone {...result} />;
  if (loading) return <Spinner label="Loading checkout" />;
  if (!cart.items.length) {
    return (
      <div className="page">
        <EmptyState icon={ShoppingBag} title="Your bag is empty" text="Add a product before you check out." to="/shop" action="Go to the shop" />
      </div>
    );
  }

  const { addresses } = book;
  const defaultId = (addresses.find((address) => address.isDefault) || addresses[0])?._id || '';
  const addressId = pickedId || defaultId;

  return (
    <div className="page space-y-6">
      <h1 className="text-4xl font-extrabold">Checkout</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <AddressPicker book={book} selectedId={addressId} onSelect={setPickedId} />
          <PaymentPicker value={paymentMethod} onChange={setPaymentMethod} />
        </div>
        <OrderSummary summary={cart.summary}>
          <Notice>{error || book.error}</Notice>
          <button type="button" className="btn btn-accent w-full" disabled={placing || !addressId} onClick={() => placeOrder(addressId, paymentMethod)}>
            {placing ? 'Placing order…' : 'Place order'}
          </button>
          {!addressId && <p className="text-center text-sm text-ink-soft">Add a delivery address first.</p>}
        </OrderSummary>
      </div>
    </div>
  );
}
