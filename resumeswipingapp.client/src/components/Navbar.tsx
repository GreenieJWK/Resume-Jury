import { useState } from 'react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';
import NotificationBadge from './NotificationBadge';
import { useBanner } from '../hooks/useBanner'
import UploadModal from '../UploadModal';

const Navbar = () => {
    const [showLogin, setShowLogin] = useState(false);
    const [collapsed, setCollapsed] = useState(true);

    const newFeedbackCount = useBanner()

    const [showUpload, setShowUpload] = useState(false);

    const handleModalClose = () => {
        setShowUpload(false);
    };

    const handleOpenUpload = () => {
        setShowUpload(true);
    };
    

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

                            <li className="nav-item" id="uploadButton">
                                <a
                                    className="nav-link"
                                    href="#"
                                    onClick={e => {
                                        e.preventDefault();
                                        handleOpenUpload();
                                    }}
                                >
                                    Upload
                                </a>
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
            <UploadModal isOpen={showUpload} onClose={handleModalClose} />
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </>
    );
};

export default Navbar;