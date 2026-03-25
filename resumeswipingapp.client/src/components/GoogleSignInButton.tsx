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
        // log user in on the server, creating new account if not pre-existing
        // need to somehow store the ID in res globally?
        const res = await AuthService.login(idToken);
        console.log("login result - " + res);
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