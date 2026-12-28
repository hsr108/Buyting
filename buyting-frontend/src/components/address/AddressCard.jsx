import AddressText from './AddressText';

export default function AddressCard({ address, book, onEdit }) {
  return (
    <li className="card space-y-4 p-5">
      <AddressText address={address} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-quiet" onClick={onEdit}>
          Change
        </button>
        {!address.isDefault && (
          <button type="button" className="btn btn-quiet" onClick={() => book.makeDefault(address._id)}>
            Make default
          </button>
        )}
        <button type="button" className="btn btn-quiet text-bad" onClick={() => book.remove(address._id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
