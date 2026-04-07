import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';
import NotificationBadge from './NotificationBadge';
import { useBanner } from '../hooks/useBanner';
import { useAccountType } from '../contexts/AccountTypeContext';
import authService from '../services/AuthService';

const Navbar = () => {
    const { accountType, setAccountType } = useAccountType();
    const [showLogin, setShowLogin] = useState(accountType == "null" ? true : false);
    const [collapsed, setCollapsed] = useState(true);

    const newFeedbackCount = useBanner();

    useEffect(() => {
        // re-display login modal if auth changed to no user logged in
        const handleAuthChanged = () => {
            if (accountType == "null") {
                setShowLogin(true);
            }
        };

        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            window.removeEventListener('auth-changed', handleAuthChanged);
        };
        // only want event listener to fire once on mount, disable eslint warning if it stops deployment
    }, [accountType]);

    const handleAuthAction = async (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (accountType === "User") {
            try {
                await authService.signOut();
                setAccountType("null");
                window.dispatchEvent(new Event('auth-changed'));
            } catch (error) {
                console.error('Sign out failed', error);
            }
            return;
        }

        // Guest or no account -> Sign In flow
        setShowLogin(true);
    };

    const authLabel = accountType === "User" ? "Sign out" : "Sign in";

    return (
        <>
            <nav className="navbar navbar-expand-lg navbar-light px-3">
                <div className="container-fluid">
                    <span className="navbar-brand">
                        Resume Swiping App
                    </span>
                    <button
                        className="navbar-toggler"
                        type="button"
                        aria-controls="navbarNav"
                        aria-expanded={!collapsed}
                        aria-label="Toggle navigation"
                        onClick={() => setCollapsed(!collapsed)}
                    >
                        <NotificationBadge count={newFeedbackCount} label="New feedback on resumes">
                            <span className="navbar-toggler-icon"></span>
                        </NotificationBadge>
                    </button>
                    <div className={`collapse navbar-collapse${collapsed ? '' : ' show'}`} id="navbarNav">
                        <ul className="navbar-nav ms-auto d-flex flex-lg-row flex-column gap-3">
                            <li className="nav-item">
                                <Link className="nav-link" to="/">Home</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/account">Account</Link>
                            </li>
                            <li className="nav-item">
                                <NotificationBadge count={newFeedbackCount} label="New feedback on resumes">
                                    <Link className="nav-link" to="/resumes">Resumes</Link>
                                </NotificationBadge>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/Upload">Upload</Link>
                            </li>
                            <li className="nav-item">
                                <a
                                    className="nav-link"
                                    href="#"
                                    onClick={handleAuthAction}
                                >
                                    {authLabel}
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </>
    );
};

export default Navbar;