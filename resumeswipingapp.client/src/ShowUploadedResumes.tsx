import './Banner.css'
import React from 'react';
import ReactDOM from 'react-dom/client';
import Banner from './Banner.tsx'
import FileManagement from './FileManagement.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
    //PLACE SCRIPT CODE AND STUFF HERE
    <React.StrictMode>
        <Banner />
        <FileManagement />

        <h1>TEST FROM My Resumes PAGE</h1>

    </React.StrictMode>,
);






