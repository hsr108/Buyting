import PasswordForm from './PasswordForm';
import ProfileForm from './ProfileForm';

export default function DetailsPanel() {
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <ProfileForm />
      <PasswordForm />
    </div>
  );
}
