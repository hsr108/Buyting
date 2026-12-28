export default function AddressText({ address }) {
  return (
    <span className="block">
      <span className="flex items-center gap-2 font-semibold">
        {address.label}
        {address.isDefault && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-sm text-warn">Default</span>}
      </span>
      <span className="block text-ink-soft">
        {address.street}, {address.city}, {address.state} {address.postalCode}
      </span>
    </span>
  );
}
