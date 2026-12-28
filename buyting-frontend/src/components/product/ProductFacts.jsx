export default function ProductFacts({ features = [], specifications = {} }) {
  const specs = Object.entries(specifications);
  if (!features.length && !specs.length) return null;

  return (
    <section className="card grid gap-8 p-6 md:grid-cols-2 md:p-8">
      {features.length > 0 && (
        <div>
          <h2 className="mb-3 text-xl font-bold">Features</h2>
          <ul className="list-disc space-y-1.5 pl-5 marker:text-accent-deep">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      )}
      {specs.length > 0 && (
        <div>
          <h2 className="mb-3 text-xl font-bold">Details</h2>
          <dl className="divide-y divide-line">
            {specs.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 py-2">
                <dt className="text-ink-soft">{name}</dt>
                <dd className="text-right font-medium">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
