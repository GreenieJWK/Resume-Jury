import { GoogleLogin } from '@react-oauth/google';
import type { CredentialResponse } from '@react-oauth/google';
import AuthService from '../services/AuthService';

interface GoogleSignInButtonProps {
  onSuccess: () => void;
  onError?: () => void;
}

function GoogleSignInButton({ onSuccess, onError }: GoogleSignInButtonProps) {
  const handleError = () => onError?.();

  // Google Sign-In returns the ID token in `response.credential`
  const handleSuccess = async (response: CredentialResponse) => {
    const idToken = response?.credential ?? null;
    if (idToken) {
      await AuthService.signInWithGoogle(idToken);
      onSuccess();
    } else {
      handleError();
    }
  };

  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={handleError}
    />
  );
}

export default GoogleSignInButton;