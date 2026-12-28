import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import HeroShelf from './HeroShelf';

export default function Hero({ products }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(32rem_26rem_at_82%_20%,rgb(255_159_28/0.55),transparent_70%),radial-gradient(30rem_26rem_at_55%_110%,rgb(74_134_190/0.5),transparent_70%)]"
      />
      <div className="grid items-center gap-10 px-6 py-12 md:grid-cols-2 md:px-12 md:py-16">
        <div className="space-y-6">
          <h1 className="text-5xl leading-[1.02] font-extrabold sm:text-6xl lg:text-7xl">
            Find it.
            <br />
            Like it.
            <br />
            <span className="text-accent">Buyting.</span>
          </h1>
          <p className="max-w-md text-lg text-white/85">
            Browse by category, save what you like, and order in a few steps.
          </p>
          <Link to="/shop" className="btn btn-accent px-7">
            Start shopping
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <HeroShelf products={products} />
      </div>
    </section>
  );
}
