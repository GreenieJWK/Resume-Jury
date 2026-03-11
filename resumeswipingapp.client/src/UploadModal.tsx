import React from 'react';
import Modal from './components/Modal';
import './UploadResumePage.css';

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UploadResumePage: React.FC<UploadModalProps> = ({ isOpen, onClose }) => {


    return (

        <>

            <Modal isOpen={isOpen} onClose={onClose}>
                <label id="dropArea">
                    Drop to upload
                    <input id='fileUpload' type='file'></input>
                </label>
               
                <h1>UPLOAD THE FILE</h1>
            </Modal>
            
        </>

    );
}
export default UploadResumePage;

