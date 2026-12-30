import AddressText from './AddressText';
import askToConfirm from '../../utils/askToConfirm';
import showToast from '../../utils/showToast';

export default function AddressCard({ address, book, onEdit }) {
  const remove = async () => {
    const isSure = await askToConfirm({
      title: 'Delete this address?',
      text: `${address.street}, ${address.city} will be removed from your saved addresses.`,
      button: 'Delete address',
    });
    if (!isSure) return;
    const result = await book.remove(address._id);
    if (!result.success) showToast(result.error, 'bad');
  };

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
        <button type="button" className="btn btn-quiet text-bad" onClick={remove}>
          Delete
        </button>
      </div>
    </li>
  );
}
