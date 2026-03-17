import { GoogleLogin } from '@react-oauth/google';
import type { CredentialResponse } from '@react-oauth/google';

interface GoogleSignInButtonProps {
  onSuccess: (credentialResponse: CredentialResponse) => void;
  onError?: () => void;
}

function GoogleSignInButton({ onSuccess, onError }: GoogleSignInButtonProps) {
  const handleError = () => onError?.();

  return (
    <GoogleLogin
      onSuccess={(response) => onSuccess(response)}
      onError={handleError}
    />
  );
}

export default GoogleSignInButton;