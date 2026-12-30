import { useEffect, useRef, useState } from 'react';

// The browser's own <dialog> keeps the keyboard inside the box and closes it with Escape.
export default function ConfirmBox() {
  const box = useRef(null);
  const [question, setQuestion] = useState(null);

  useEffect(() => {
    const show = ({ detail }) => {
      setQuestion(detail);
      box.current.showModal();
    };
    window.addEventListener('confirm', show);
    return () => window.removeEventListener('confirm', show);
  }, []);

  // Answer on the click, not on the "close" event: that can come late and answer the next question.
  const reply = (isSure) => {
    question.answer(isSure);
    box.current.close();
  };

  return (
    <dialog
      ref={box}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      className="popover m-auto w-[min(26rem,calc(100%-2rem))] space-y-4 p-6 backdrop:bg-ink/50"
      onCancel={() => question.answer(false)}
    >
      <h2 id="confirm-title" className="text-xl font-bold">
        {question?.title}
      </h2>
      <p id="confirm-text" className="text-ink-soft">
        {question?.text}
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => reply(false)}>
          Go back
        </button>
        <button type="button" className="btn bg-bad text-white" onClick={() => reply(true)}>
          {question?.button}
        </button>
      </div>
    </dialog>
  );
}
