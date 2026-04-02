import AuthService from '../services/AuthService';

interface GuestSignInButtonProps {
    onSuccess: () => void;
    onError?: () => void;
}

function GuestSignInButton({ onSuccess, onError }: GuestSignInButtonProps) {
    const handleError = () => onError?.();

    // no credential ID token fetching with a Guest
    const handleSuccess = async () => {
        await AuthService.continueAsGuest();
        onSuccess();
        // log guest in on the server, creating new account if not pre-existing
        const res = await AuthService.login("guest");
        console.log("login result - " + res);
        onSuccess();
    };

    return (
        <button
            onClick={handleSuccess}
            onError={handleError}>
            Continue As Guest
        </button>
    );
}

export default GuestSignInButton;