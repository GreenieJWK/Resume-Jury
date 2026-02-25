import './Banner.css';
import './ResumeJudgeView.css';

import ResumeJudgeView from './ResumeJudgeView.tsx';
import React from 'react';
//import Banner from './Banner.tsx';
import * as Navbar from './components/Navbar.tsx';

function App() {
    return (

            <>
                <Navbar.default />
                <ResumeJudgeView />
            </>
    );
}

export default App;