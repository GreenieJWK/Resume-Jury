
type CredentialResponse = {
  credential: string;
  clientId?: string;
  select_by?: string;
};

interface GoogleSignInButtonProps {
  onSuccess: (credentialResponse: CredentialResponse) => void;
  onError?: () => void;
}

function GoogleSignInButton({ onSuccess, onError }: GoogleSignInButtonProps) {
  const handleSignInClick = () => {
    try {
      const response: CredentialResponse = { credential: '' };
      onSuccess(response);
    } catch {
      onError?.();
    }
  };

  return (
    //<GoogleLogin
    //    onSuccess={onSuccess}
    //    onError={onError || (() => console.log('Login Failed'))}
    //    useOneTap
    //    text="signin_with"
    //    shape="rectangular"
    //    size="large"
    //    width="100%"
    ///>
    <button onClick={handleSignInClick}>Sign In with Google</button>
  );
}

export default GoogleSignInButton;