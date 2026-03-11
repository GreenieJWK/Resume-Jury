import React, { type ChangeEvent } from 'react';
import Modal from './components/Modal';
import './UploadResumePage.css';


interface UploadModalProps {
    sentResume: (input:string) => void;
    isOpen: boolean;
    onClose: () => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, sentResume }) => {

    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;
        
        if (files) {
            const resume = files[0];
            const url = URL.createObjectURL(resume);
            sentResume(url);
        };
    };


    return (

        <>

            <Modal isOpen={isOpen} onClose={onClose}>
                <label id="dropArea">
                    Drop to upload
                    <input id='fileUpload' type='file' onChange={handleInputedResume}></input>
                </label>
               
                <h1>UPLOAD THE FILE</h1>
            </Modal>
           
        </>

    );
}
export default UploadModal;

