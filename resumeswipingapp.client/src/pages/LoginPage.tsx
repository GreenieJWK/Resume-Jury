import { useNavigate } from 'react-router';
import GoogleSignInButton from '../components/GoogleSignInButton';

function LoginPage() {
    const navigate = useNavigate();

    // Success handler for Google sign-in
    // Will figure out what "any" actually is later.
    const handleGoogleSignInSuccess = (credentialResponse: any) => {
        // Process credentialResponse (e.g., send to backend for verification)
        console.log('Google Sign In Success:', credentialResponse);
        navigate('/');
    };

    // Error handler for Google sign-in
    const handleGoogleSignInError = () => {
        console.error('Google Sign In failed');
    };

    return (
        <>
            <h1 className="h3 mb-2">Resume Swiping App</h1>
            <p className="text-muted mb-4">Sign in to continue</p>

            <GoogleSignInButton
                onSuccess={handleGoogleSignInSuccess}
                onError={handleGoogleSignInError}
            />

            <p className="text-muted small mt-4 mb-0">
                Do we have a Terms of Service or Privacy Policy?
            </p>
        </>
    );
}

export default LoginPage;