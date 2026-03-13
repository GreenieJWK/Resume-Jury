import { GoogleLogin } from '@react-oauth/google';

interface GoogleSignInButtonProps {
    onSuccess: (credentialResponse: any) => void;
    onError?: () => void;
}

function GoogleSignInButton({ onSuccess, onError }: GoogleSignInButtonProps) {
    return (
        <GoogleLogin
            onSuccess={onSuccess}
            onError={onError || (() => console.log('Login Failed'))}
            useOneTap
            text="signin_with"
            shape="rectangular"
            size="large"
        >
        </GoogleLogin>
        
    )
}

export default GoogleSignInButton;