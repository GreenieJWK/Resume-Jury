import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router";
import './index.css';
import App from './App.tsx';
import MyResumesView from './ShowUploadedResumesWrapper.tsx'
import AccoutView from './AccountPage.tsx'
import UploadView from './UploadResumeWrapper.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
    <BrowserRouter>
        <Routes>

                <Route index element={<App />} />
                <Route path="/MyResumes" element={<MyResumesView/>}></Route>
                <Route path="/Account" element={<AccoutView/>}></Route>
                <Route path="/Upload" element={<UploadView/>}></Route>

        </Routes>
        </BrowserRouter>
    </StrictMode>,
   
)
