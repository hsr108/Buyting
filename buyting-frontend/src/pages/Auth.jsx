import { useState } from 'react';
import LoginForm from '../components/auth/LoginForm';
import OtpForm from '../components/auth/OtpForm';
import RegisterForm from '../components/auth/RegisterForm';
import Notice from '../components/ui/Notice';

const TITLES = { login: 'Welcome back', register: 'Create your account', otp: 'Confirm your email' };

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  const askForCode = (address) => {
    setEmail(address);
    setMode('otp');
  };

  const finish = () => {
    setIsVerified(true);
    setMode('login');
  };

  return (
    <div className="page grid place-items-center">
      <section className="card w-full max-w-md space-y-6 p-7 sm:p-9">
        <h1 className="text-3xl font-extrabold">{TITLES[mode]}</h1>
        {isVerified && mode === 'login' && <Notice tone="good">Your email is confirmed. You can log in now.</Notice>}
        {mode === 'login' && <LoginForm />}
        {mode === 'register' && <RegisterForm onRegistered={askForCode} />}
        {mode === 'otp' && <OtpForm email={email} onVerified={finish} />}
        <p className="text-center text-ink-soft">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
    </div>
  );
}
