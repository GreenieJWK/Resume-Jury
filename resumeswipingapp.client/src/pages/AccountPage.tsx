import { useEffect, useState } from 'react';
import authService from '../services/AuthService';
import { apiFetch } from '../utils/api';
import NocClassificationPicker from '../components/NocClassificationPicker';
import { useSelectedNocCode } from '../contexts/SelectedNocCodeContext';

type AccountUser = {
    name: string;
    email: string;
};

const AccountView = () => {
    const [user, setUser] = useState<AccountUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState('');
    const { selectedNocCode, setSelectedNocCode } = useSelectedNocCode();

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

                // Treat unauthenticated as "not signed in", not as a load error.
                if (message.includes('(401)')) {
                    setUser(null);
                    return;
                }

                setError('Failed to load account information.');
                setUser(null);
            } finally {
                setIsLoading(false);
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
            window.dispatchEvent(new Event('auth-changed'));
        } catch (err) {
            const message = err instanceof Error ? err.message : '';

            // For testing: if already signed out, treat as success.
            if (message.includes('(401)')) {
                setUser(null);
                return;
            }

            setError('Failed to sign out.');
        } finally {
            setIsSigningOut(false);
        }
    };

    return (
        <div>
            <h1>Account</h1>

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

            <button
                type="button"
                className="btn btn-outline-danger"
                onClick={handleSignOut}
                disabled={isSigningOut}
            >
                {isSigningOut ? 'Signing out...' : 'Sign out'}
            </button>

            {error && <p className="text-danger">{error}</p>}

            <hr />
            <NocClassificationPicker onSelectedNocCodeChange={setSelectedNocCode} />
            <p className="mt-2 mb-0">
                <strong>Active NOC code:</strong> {selectedNocCode ?? 'None'}
            </p>
        </div>
    );
};

export default AccountView;
