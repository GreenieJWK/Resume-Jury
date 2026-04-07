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

    const handleGuestSignInSuccess = (/*_idToken: string*/) => {
        setAccountType("Guest");
        window.dispatchEvent(new Event('auth-changed'));
        onClose();
    };

    const handleGuestSignInError = () => {
        console.error('Guest Sign In failed');
    };

    // don't allow the sign-in modal to be closed via the X button if no account is in use
    const forcedSignInCheck = () => {
        if (accountType == "null") {
            return true;
        }
        else { return false }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} disableClose={forcedSignInCheck()}>
            <h1 className="h3 mb-2">Sign in</h1>
            <GoogleSignInButton
                onSuccess={handleGoogleSignInSuccess}
                onError={handleGoogleSignInError}
            />
            <GuestSignInButton
                onSuccess={handleGuestSignInSuccess}
                onError={handleGuestSignInError}
            ></GuestSignInButton>
            <p className="text-muted small mt-4 mb-0">
                Terms of Service and Privacy Policy are for nerds lol
            </p>
        </Modal>
    );
};

export default LoginModal;