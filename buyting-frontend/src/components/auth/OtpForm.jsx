import { useState } from 'react';
import useAuth from '../../context/useAuth';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function OtpForm({ email, onVerified }) {
  const { verifyEmail, resendOtp } = useAuth();
  const [otp, setOtp] = useState('');
  const [notice, setNotice] = useState({ tone: 'good', text: `We sent a code to ${email}.` });

  const submit = async (event) => {
    event.preventDefault();
    const result = await verifyEmail(email, otp);
    if (result.success) onVerified();
    else setNotice({ tone: 'bad', text: result.error });
  };

  const resend = async () => {
    const result = await resendOtp(email);
    setNotice(result.success ? { tone: 'good', text: 'We sent a new code.' } : { tone: 'bad', text: result.error });
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <Notice tone={notice.tone}>{notice.text}</Notice>
      <Field label="Code from the email" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(event) => setOtp(event.target.value.trim())} />
      <button type="submit" className="btn btn-primary w-full">
        Confirm email
      </button>
      <button type="button" className="btn btn-quiet w-full" onClick={resend}>
        Send a new code
      </button>
    </form>
  );
}
