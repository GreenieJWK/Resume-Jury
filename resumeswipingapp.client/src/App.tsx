//import './Banner.css';
//import './ResumeJudgeView.css';

//import ResumeJudgeView from './pages/ResumeJudgeView.tsx';
//import React from 'react';
//import Banner from './Banner.tsx';
import Navbar from './components/Navbar';
import { Outlet } from 'react-router-dom';

function App() {
    return (

            <>
                <Navbar/>
                <div className="container mt-4">
                <Outlet />
               </div>
            </>
    );
}

export default App;