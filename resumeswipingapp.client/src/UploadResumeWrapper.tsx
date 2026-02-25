import './Banner.css'
import Banner from './Banner.tsx'
import FileManagement from './FileManagement.tsx';
import UploadResumePage from './UploadResumePage.tsx';

const UploadedResumes = () => {
    return (
        <>
            <Banner />
            <FileManagement />
            <UploadResumePage />

        </>
    );
}

export default UploadedResumes;
