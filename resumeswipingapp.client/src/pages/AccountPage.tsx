import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/AuthService';
import FeedbackService from '../services/FeedbackService';
import { apiFetch } from '../utils/api';
//import NocClassificationPicker from '../components/NocClassificationPicker';
//import { useSelectedNocCode } from '../contexts/SelectedNocCodeContext';
import { useAccountType } from '../contexts/AccountTypeContext';

type AccountUser = {
    name: string;
    email: string;
};

const AccountView = () => {
    const [user, setUser] = useState<AccountUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [isDeletingAccount, setIsDeletingAccount] = useState(false);
    const [isResettingFeedback, setIsResettingFeedback] = useState(false);
    const [resetMessage, setResetMessage] = useState('');
    const [error, setError] = useState('');
    //const { selectedNocCode, setSelectedNocCode } = useSelectedNocCode();
    const { accountType, setAccountType } = useAccountType();
    const navigate = useNavigate();

    useEffect(() => {
        const loadUser = async () => {
            setIsLoading(true);
            setError('');

            try {
                const data = await apiFetch<{
                    Name?: string;
                    Email?: string;
                    name?: string;
                    email?: string;
                }>('/api/auth/me', {
                    method: 'GET'
                });

                setUser({
                    name: data.name ?? data.Name ?? '',
                    email: data.email ?? data.Email ?? ''
                });
            } catch (err) {
                const message = err instanceof Error ? err.message : '';

                if (message.includes('(401)')) {
                    setUser(null);
                    return;
                }

                setError('Failed to load account information.');
                setUser(null);
            } finally {
                setIsLoading(false);
                if (accountType != "User") {
                    navigate('/'); // navigate to JudgeView
                }
            }
        };

        const handleAuthChanged = () => {
            void loadUser();
        };

        void loadUser();
        window.addEventListener('auth-changed', handleAuthChanged);

        return () => {
            window.removeEventListener('auth-changed', handleAuthChanged);
        };
    }, []);

    const handleSignOut = async () => {
        setIsSigningOut(true);
        setError('');

        try {
            await authService.signOut();
            setUser(null);
            setAccountType("null");
            window.dispatchEvent(new Event('auth-changed'));
        } catch (err) {
            const message = err instanceof Error ? err.message : '';

            if (message.includes('(401)')) {
                setUser(null);
                return;
            }

            setError('Failed to sign out.');
        } finally {
            setIsSigningOut(false);
        }
    };

    const handleDeleteAccount = async () => {
        const confirmed = window.confirm('Delete your account? This action cannot be undone.');
        if (!confirmed) {
            return;
        }

        setIsDeletingAccount(true);
        setError('');

        try {
            await authService.deleteAccount();
            setUser(null);
            setAccountType("null");
            window.dispatchEvent(new Event('auth-changed'));
        } catch (err) {
            const message = err instanceof Error ? err.message : '';

            if (message.includes('(403)')) {
                setError('This account cannot be deleted.');
                return;
            }

            if (message.includes('(401)')) {
                setUser(null);
                setAccountType("null");
                window.dispatchEvent(new Event('auth-changed'));
                return;
            }

            setError('Failed to delete account.');
        } finally {
            setIsDeletingAccount(false);
        }
    };

    const handleResetFeedback = async () => {
        const confirmed = window.confirm('Reset your feedback history? You will be able to rejudge all resumes.');
        if (!confirmed) {
            return;
        }

        setIsResettingFeedback(true);
        setError('');
        setResetMessage('');

        try {
            const result = await FeedbackService.resetFeedbackHistory();
            setResetMessage(`Successfully cleared ${result.feedbacksCleared} feedback records.`);
        } catch (err) {
            const message = err instanceof Error ? err.message : '';

            if (message.includes('(401)')) {
                setUser(null);
                window.dispatchEvent(new Event('auth-changed'));
                return;
            }

            setError('Failed to reset feedback history.');
        } finally {
            setIsResettingFeedback(false);
        }
    };

    return (
        <div className="p-3">
            {/*<h1>Account</h1>*/}

            {isLoading && <p>Loading account...</p>}

            {!isLoading && !user && (
                <p>Not signed in.</p>
            )}

            {!isLoading && user && (
                <>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                </>
            )}

            <div className="d-flex gap-2">
                <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleSignOut}
                    disabled={isSigningOut || isDeletingAccount || isResettingFeedback}
                >
                    {isSigningOut ? 'Signing out...' : 'Sign out'}
                </button>

                {user && (
                    <>
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={handleResetFeedback}
                            disabled={isResettingFeedback || isSigningOut || isDeletingAccount}
                        >
                            {isResettingFeedback ? 'Resetting...' : 'Rejudge Resumes'}
                        </button>

                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleDeleteAccount}
                            disabled={isDeletingAccount || isSigningOut || isResettingFeedback}
                        >
                            {isDeletingAccount ? 'Deleting account...' : 'Delete account'}
                        </button>
                    </>
                )}
            </div>

            {error && <p className="text-danger mt-2">{error}</p>}
            {resetMessage && <p className="text-success mt-2">{resetMessage}</p>}

            {/*<hr />*/}
            {/*<NocClassificationPicker onSelectedNocCodeChange={setSelectedNocCode} />*/}
            {/*<p className="mt-2 mb-0">*/}
            {/*    <strong>Active NOC code:</strong> {selectedNocCode ?? 'None'}*/}
            {/*</p>*/}
        </div>
    );
};

export default AccountView;
