import { useState } from 'react';
import UploadModal from './UploadModal';

const UploadResumePage = () => {
    const [showUpload, setShowUpload] = useState(false);

    const handleModalClose = () => {
        setShowUpload(false);
    };

    const handleOpenUpload = () => {
        setShowUpload(true);
    };

    return (
        <>
            <UploadModal isOpen={showUpload} onClose={handleModalClose} />

            <li id="uploadButton">
                <a
                    className="nav-link"
                    href="#"
                    onClick={e => {
                        e.preventDefault();
                        handleOpenUpload();
                    }}
                >
                    Upload
                </a>
            </li>
        </>
    );
};

export default UploadResumePage;
