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

    const handleGoogleSignInSuccess = () => {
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

    const hideCloseButton = accountType !== "User" && accountType !== "Guest";

    return (
        <Modal isOpen={isOpen} onClose={onClose} disableClose={hideCloseButton}>
            <div className="mb-3">
                <h1 className="h4 text-center">Welcome to Resume Swiping App</h1>
                <div className="text-center small my-4">
                    <p className="text-muted">
                        Help people improve their resumes by rating them as good or bad.
                    </p>
                    <p className="text-muted">
                        Sign in to have your own resumes rated.
                    </p>
                    <p className="text-muted">
                        Continue as guest if you only want to review and judge resumes.
                    </p>
                </div>
            </div>

            <div className="d-flex justify-content-center mb-2">
                <GoogleSignInButton
                    onSuccess={handleGoogleSignInSuccess}
                    onError={handleGoogleSignInError}
                />
            </div>

            <div className="d-flex align-items-center my-2">
                <hr className="flex-grow-1 m-0" />
                <span className="px-2 text-muted small">or</span>
                <hr className="flex-grow-1 m-0" />
            </div>

            <GuestSignInButton
                onSuccess={handleGuestSignInSuccess}
                onError={handleGuestSignInError}
            />

            <p className="text-muted small text-center mt-3 mb-0">
                By continuing, you agree to the Terms of Service and Privacy Policy.
            </p>
        </Modal>
    );
};

export default LoginModal;