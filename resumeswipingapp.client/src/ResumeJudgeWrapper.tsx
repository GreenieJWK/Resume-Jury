import './Banner.css';
import './ResumeJudgeView.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import Banner from './Banner.tsx';
import ResumeJudgeView from './ResumeJudgeView.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
    //PLACE SCRIPT CODE AND STUFF HERE
    <React.StrictMode>
        <Banner />
        <ResumeJudgeView />

    </React.StrictMode>,
);
