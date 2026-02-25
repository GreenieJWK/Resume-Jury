import { useState } from 'react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';

const Navbar = () => {
    const [showLogin, setShowLogin] = useState(false);

    return (
        <>
            <nav className="navbar navbar-expand navbar-light px-3">
                <div className="navbar-brand">
                    Resume Swiping App
                </div>
                <ul className="navbar-nav ms-auto d-flex flex-row gap-3">
                    <li className="nav-item">
                        <Link className="nav-link" to="/">Home</Link>
                    </li>
                    <li className="nav-item">
                        <Link className="nav-link" to="/Account">Account</Link>
                    </li>
                    <li className="nav-item">
                        <Link className="nav-link" to="/My Resumes">MyResumes</Link>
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
            </nav>
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </>
    );
};

export default Navbar;