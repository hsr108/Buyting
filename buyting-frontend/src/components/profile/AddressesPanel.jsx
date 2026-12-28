import { useState } from 'react';
import { Plus } from 'lucide-react';
import AddressCard from '../address/AddressCard';
import AddressForm from '../address/AddressForm';
import Notice from '../ui/Notice';
import Spinner from '../ui/Spinner';
import useAddressBook from '../../hooks/useAddressBook';

export default function AddressesPanel() {
  const book = useAddressBook();
  const [editing, setEditing] = useState(null);
  const { addresses, error, loading } = book;

  if (loading && !addresses.length) return <Spinner label="Loading addresses" />;
  if (editing) {
    return (
      <div className="card p-6">
        <h2 className="mb-4 text-xl font-bold">{editing._id ? 'Change address' : 'New address'}</h2>
        <AddressForm address={editing._id ? editing : undefined} onSave={book.save} onClose={() => setEditing(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Notice>{error}</Notice>
      {!addresses.length && <p className="text-ink-soft">You have no saved addresses.</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {addresses.map((address) => (
          <AddressCard key={address._id} address={address} book={book} onEdit={() => setEditing(address)} />
        ))}
      </ul>
      <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
        <Plus size={18} />
        Add address
      </button>
    </div>
  );
}
