// <ConfirmBox /> listens for this event. Resolves to true only when the user presses the action button.
export default function askToConfirm({ title, text, button }) {
  return new Promise((answer) => {
    window.dispatchEvent(new CustomEvent('confirm', { detail: { title, text, button, answer } }));
  });
}
