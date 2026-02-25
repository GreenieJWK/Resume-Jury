import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App.tsx';
import MyResumesView from './ShowUploadedResumes.tsx'
import AccoutView from './AccountPage.tsx'
//import LoginPage from './pages/LoginPage.tsx'
import { BrowserRouter, Routes, Route } from "react-router";
createRoot(document.getElementById('root')!).render(
    <StrictMode>
    <BrowserRouter>
        <Routes>

                <Route index element={<App />} />
                <Route path="/MyResumes" element={<MyResumesView />}></Route>
                <Route path="/Account" element={<AccoutView />}></Route>
                {/*<Route path="/login" element={<LoginPage />} />*/}

        </Routes>
        </BrowserRouter>
    </StrictMode>,
   
)
