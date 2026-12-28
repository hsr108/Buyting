import { useState } from 'react';
import { Star } from 'lucide-react';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';
import Notice from '../ui/Notice';

export default function ReviewForm({ productId, onSaved }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const result = await attempt(() => api.post('/user/reviews', { productId, rating, comment }));
    setError(result.error || '');
    if (!result.success) return;
    setComment('');
    showToast('Thank you. Your review is saved.');
    onSaved();
  };

  return (
    <form className="card space-y-4 p-6" onSubmit={submit}>
      <h3 className="text-lg font-bold">Write a review</h3>
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Your rating</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="icon-btn cursor-pointer has-focus-visible:outline-3">
              <input type="radio" name="rating" className="sr-only" checked={rating === value} onChange={() => setRating(value)} />
              <span className="sr-only">{value} out of 5</span>
              <Star className={value <= rating ? 'fill-accent text-accent' : 'text-ink-soft'} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-semibold">
        Your comment
        <textarea required rows={4} className="field mt-1.5 font-normal" value={comment} onChange={(event) => setComment(event.target.value)} />
      </label>
      <Notice>{error}</Notice>
      <button type="submit" className="btn btn-primary w-full">
        Send review
      </button>
    </form>
  );
}
