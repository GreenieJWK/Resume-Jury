import React from 'react';
import Modal from './Modal';
import GoogleSignInButton from './GoogleSignInButton';
import GuestSignInButton from './GuestSignInButton';
import { useAccountType } from '../contexts/AccountTypeContext';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
    const { accountType, setAccountType } = useAccountType();

    const handleGoogleSignInSuccess = (_idToken: string) => {
        setAccountType("User");
        window.dispatchEvent(new Event('auth-changed'));
        onClose();
    };

    const handleGoogleSignInError = () => {
        console.error('Google Sign In failed');
    };

    const handleGuestSignInSuccess = () => {
        setAccountType("Guest");
        window.dispatchEvent(new Event('auth-changed'));
        onClose();
    };

    const handleGuestSignInError = () => {
        console.error('Guest Sign In failed');
    };

    // don't allow the sign-in modal to be closed via the X button if no account is in use
    const isSignInRequired = accountType === "null";

    return (
        <Modal isOpen={isOpen} onClose={onClose} disableClose={isSignInRequired}>
            <div className="text-center mb-4">
                <h1 className="h4 mb-2">Welcome</h1>
                <p className="text-muted mb-0">Sign in to continue using Resume Swiping App.</p>
            </div>

            <div className="d-flex justify-content-center mb-3">
                <GoogleSignInButton
                    onSuccess={handleGoogleSignInSuccess}
                    onError={handleGoogleSignInError}
                />
            </div>

            <div className="d-flex align-items-center my-3">
                <hr className="flex-grow-1 m-0" />
                <span className="px-2 text-muted small">or</span>
                <hr className="flex-grow-1 m-0" />
            </div>

            <GuestSignInButton
                onSuccess={handleGuestSignInSuccess}
                onError={handleGuestSignInError}
            />

            <p className="text-muted small text-center mt-4 mb-0">
                By continuing, you agree to the Terms of Service and Privacy Policy.
            </p>
        </Modal>
    );
};

export default LoginModal;