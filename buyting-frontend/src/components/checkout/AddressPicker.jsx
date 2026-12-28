import { useState } from 'react';
import { Plus } from 'lucide-react';
import AddressForm from '../address/AddressForm';
import AddressText from '../address/AddressText';
import Spinner from '../ui/Spinner';

export default function AddressPicker({ book, selectedId, onSelect }) {
  const [isAdding, setIsAdding] = useState(false);
  const { addresses, loading, save } = book;
  const showForm = isAdding || (!loading && addresses.length === 0);

  return (
    <section className="card space-y-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Delivery address</h2>
        {!showForm && (
          <button type="button" className="btn btn-quiet" onClick={() => setIsAdding(true)}>
            <Plus size={18} />
            New address
          </button>
        )}
      </div>
      {loading && addresses.length === 0 && <Spinner label="Loading addresses" />}
      {showForm && <AddressForm onSave={save} onClose={() => setIsAdding(false)} />}
      <div className="grid gap-3 sm:grid-cols-2">
        {addresses.map((address) => (
          <label key={address._id} className="flex cursor-pointer gap-3 rounded-2xl border-2 border-line p-4 has-checked:border-ink has-checked:bg-canvas">
            <input type="radio" name="address" className="mt-1 size-5 flex-none accent-ink" checked={selectedId === address._id} onChange={() => onSelect(address._id)} />
            <AddressText address={address} />
          </label>
        ))}
      </div>
    </section>
  );
}
