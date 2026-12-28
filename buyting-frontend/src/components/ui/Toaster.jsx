import { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

export default function Toaster() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timer;
    const show = ({ detail }) => {
      clearTimeout(timer);
      setToast(detail);
      timer = setTimeout(() => setToast(null), 4000);
    };
    window.addEventListener('toast', show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('toast', show);
    };
  }, []);

  const Icon = toast?.tone === 'bad' ? CircleAlert : CircleCheck;

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
      {toast && (
        <p className="glass flex items-center gap-2 rounded-full px-5 py-3 font-semibold">
          <Icon size={20} className={toast.tone === 'bad' ? 'text-bad' : 'text-good'} aria-hidden="true" />
          {toast.message}
        </p>
      )}
    </div>
  );
}
