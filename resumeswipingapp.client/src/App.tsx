//import './Banner.css';
//import './ResumeJudgeView.css';

//import ResumeJudgeView from './pages/ResumeJudgeView.tsx';
//import React from 'react';
//import Banner from './Banner.tsx';
import Navbar from './components/Navbar';
import { Outlet } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { SelectedNocCodeProvider } from './contexts/SelectedNocCodeProvider';
import { AccountTypeProvider } from './contexts/AccountTypeProvider';

function App() {
    return (
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <SelectedNocCodeProvider>
                <AccountTypeProvider>
                    <Navbar />
                    <div className="container mt-4">
                        <Outlet />
                    </div>
                </AccountTypeProvider>
            </SelectedNocCodeProvider>
        </GoogleOAuthProvider>
    );
}

export default App;