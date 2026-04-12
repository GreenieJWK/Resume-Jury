import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import LoginModal from './LoginModal';
import NotificationBadge from './NotificationBadge';
import { useBanner } from '../hooks/useBanner';
import UploadModal from '../UploadModal';
import { useAccountType } from '../contexts/AccountTypeContext';
import authService from '../services/AuthService';

const Navbar = () => {
    const { accountType, setAccountType } = useAccountType();
    const [showLogin, setShowLogin] = useState(accountType == "null" ? true : false);
    const [collapsed, setCollapsed] = useState(true);

    const navigate = useNavigate();
    const newFeedbackCount = useBanner();
    const [showUpload, setShowUpload] = useState(false);
    const handleModalClose = () => {
        setShowUpload(false);
    };
    const handleOpenUpload = () => {
        setShowUpload(true);
    };

    useEffect(() => {
        // re-display login modal if auth changed to no user logged in
        const handleAuthChanged = () => {
            if (accountType == "null") {
                setShowLogin(true);
            }
            navigate('/'); // navigate to JudgeView
        };

        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            // having it remove the event listener here stops the listener from ever working?
            // don't understand the specifics of why that is
            //window.removeEventListener('auth-changed', handleAuthChanged);
        };
        // only want event listener to fire once on mount, disable eslint warning if it stops deployment
    }, [accountType, navigate]);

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

    const isSignedIn = accountType === "User";
    const authLabel = isSignedIn ? "Sign Out" : "Sign In";

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `nav-link px-3 rounded-pill d-flex align-items-center ${isActive ? "active bg-primary text-white fw-semibold shadow-sm" : ""}`;

    return (
        <>
            <nav className="navbar navbar-expand-lg navbar-light bg-body-tertiary border border-primary-subtle shadow-sm px-3 py-3 border-bottom">
                <div className="container-fluid">
                    <a className="navbar-brand mb-0 d-flex align-items-center" href="/">
                        <img
                            src="/logo.svg"
                            alt="Resume Jury"
                            width={40}
                            height={40}
                            style={{ display: 'inline-block' }}
                        />
                        {/* Text visible if screen is md or larger */}
                        <span className="ms-2 d-none d-md-inline fw-semibold">Resume Jury</span>
                        <span className="visually-hidden">Resume Jury</span>
                    </a>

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
                        <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center gap-2">
                            <li className="nav-item d-flex align-items-center">
                                <NavLink className={navLinkClass} to="/" end>
                                    Judge Resumes
                                </NavLink>
                            </li>

                            {isSignedIn && (
                                <>
                                    <li className="nav-item d-flex align-items-center">
                                        <NotificationBadge count={newFeedbackCount} label="New feedback on resumes">
                                            <NavLink className={navLinkClass} to="/resumes" end>
                                                My Resumes
                                            </NavLink>
                                        </NotificationBadge>
                                    </li>
                                    <li className="nav-item d-flex align-items-center">
                                        <NavLink className={navLinkClass} to="/account" end>
                                            My Account
                                        </NavLink>
                                    </li>
                                    <li className="nav-item d-flex align-items-center">
                                        <a
                                            className="nav-link px-3 rounded-pill d-flex align-items-center"
                                            href="#"
                                            onClick={e => {
                                                e.preventDefault();
                                                handleOpenUpload();
                                            }}
                                        >
                                            Upload Resume
                                        </a>
                                    </li>
                                </>
                            )}

                            <li className="nav-item d-flex align-items-center">
                                <a
                                    className="nav-link px-3 rounded-pill d-flex align-items-center"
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

            <UploadModal isOpen={showUpload} onClose={handleModalClose} />
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </>
    );
};

export default Navbar;