import React from 'react';
import { useState } from 'react';
import UploadModal from './UploadModal';




const UploadResumePage = () => {
    const [showUpload, setShowUpload] = useState(false);

    return (

        <>
            <UploadModal isOpen={showUpload} onClose={() => setShowUpload(false)}>

            </UploadModal>

            <li id="uploadButton">
                <a
                    className="nav-link"
                    href="#"
                    onClick={e => {
                        e.preventDefault();
                        setShowUpload(true);
                    }}
                >
                    Upload
                </a>
            </li>
            
        </>

    );
}
export default UploadResumePage;

