import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';
import NotificationBadge from './NotificationBadge';
import { useBanner } from '../hooks/useBanner'
import { useAccountType } from '../contexts/AccountTypeContext';

const Navbar = () => {
    const { accountType } = useAccountType();
    const [showLogin, setShowLogin] = useState(accountType == "null" ? true : false);
    const [collapsed, setCollapsed] = useState(true);

    const newFeedbackCount = useBanner()

    useEffect(() => {
        // re-display login modal if auth changed to no user logged in
        const handleAuthChanged = () => {
            if (accountType == "null") {
                setShowLogin(true);
            }
        };
        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            // having it remove the event listener here stops the listener from ever working?
            // don't understand the specifics of why that is
            //window.removeEventListener('auth-changed', handleAuthChanged);
        };
        // only want event listener to fire once on mount, disable eslint warning if it stops deployment
    }, []);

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
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className={`collapse navbar-collapse${collapsed ? '' : ' show'}`} id="navbarNav">
                        <ul className="navbar-nav ms-auto d-flex flex-lg-row flex-column gap-3">
                            <li className="nav-item d-flex align-items-center">
                                <NotificationBadge count={newFeedbackCount} label="New feedback" iconClassName="bi bi-envelope-fill"/>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/">Home</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/account">Account</Link>
                            </li>
                            <li className="nav-item"> 
                                <Link className="nav-link" to="/resumes">Resumes</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/Upload">Upload</Link>
                            </li>
                            <li className="nav-item">
                                <a
                                    className="nav-link"
                                    href="#"
                                    onClick={e => {
                                        e.preventDefault();
                                        setShowLogin(true);
                                    }}
                                >
                                    Login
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