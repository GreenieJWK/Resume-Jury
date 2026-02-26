import { Link } from 'react-router-dom'

const ShowUploadedResumesView = () => {
    return (
        <>
             <h1>TEST FROM My Resumes PAGE</h1>
            <nav>
                <Link className="Button" id="UploadButton" to="/Upload">Upload Resume Page</Link>
            </nav>


        </>
  );
}

export default ShowUploadedResumesView;