//import './Banner.css';
//import './ResumeJudgeView.css';

//import ResumeJudgeView from './pages/ResumeJudgeView.tsx';
import React from 'react';
//import Banner from './Banner.tsx';
import Navbar from './components/Navbar';
import { Outlet } from 'react-router-dom';
import { GoogleOAuthProvider } from "@react-oauth/google";

function App() {
    return (

            <>
                <GoogleOAuthProvider clientId="1030009161031-eor4qjv2q3mnjp0bnugu2phsrjeahcvn.apps.googleusercontent.com">
                    <Navbar/>
                    <div className="container mt-4">
                    <Outlet />
                   </div>
                </GoogleOAuthProvider>
            </>
    );
}

export default App;