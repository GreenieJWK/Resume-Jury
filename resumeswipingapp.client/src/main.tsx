import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './index.css';
import './index.scss';
import App from './App.tsx';
import ResumeManagementPage from './pages/ResumeManagementPage.tsx';
import AccoutView from './pages/AccountPage.tsx';
import ResumeJudgeView from './pages/ResumeJudgeView.tsx';
import UploadView from './UploadResumeWrapper.tsx';
import { BrowserRouter, Routes, Route } from "react-router-dom";

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route element={<App />}>
                    <Route index element={<ResumeJudgeView />} />
                    <Route path="resumes" element={<ResumeManagementPage />}/>
                    <Route path="account" element={<AccoutView />} />
                    <Route path="Upload" element={<UploadView/> }/>
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>
   )
