import { useRef, useState } from 'react';

function FileManagement() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null); // PING ADDED
    return (
        <div style={{ marginBottom: '1rem' }}>
            <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
            />
            <button onClick={() => fileInputRef.current?.click()}>
                Choose file
            </button>
            <button onClick={uploadResume} disabled={!selectedFile} style={{ marginLeft: '0.5rem' }}>
                Upload
            </button>
            <button onClick={downloadRandomResume} style={{ marginLeft: '0.5rem' }}>
                Download Random Resume
            </button>
            {selectedFile && <span style={{ marginLeft: '0.5rem' }}>{selectedFile.name}</span>}
            {uploadStatus && <div>{uploadStatus}</div>}
        </div>)

        // uploadResume
        // select a file
        // turn the file into FormData
        // throw it at api/resumes/upload
        // if the upload is successful, show the id of the uploaded resume and clear the selected file
        // else, show an error message
    async function uploadResume() {


        if (!selectedFile) {
            setUploadStatus('Select a file first.');
            return;
        }

        setUploadStatus('Uploading...');
        const formData = new FormData();
        formData.append('file', selectedFile);
        try {
            const response = await fetch('/api/resumes/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                setUploadStatus(`Uploaded. Id: ${result.id}`);
                setSelectedFile(null);
            }
        }
        catch (e) {
            console.log("Error:" + e);
            setUploadStatus("Error" + e);
        }
        
    }

    // downloadResume
    // for testing ONLY
    // fetch api/resumes/download/{id} with GET

    //async function downloadResume(id: string) {
    //    const response = await fetch(`api/resumes/download/${id}`);
    //    if (response.ok) {
    //        // the return is a File type
    //        // we want to download it
    //        // get the blob
    //        // put the blob in a url and into a link
    //        // click it
    //        // delete the link
    //        const blob = await response.blob();
    //        const url = window.URL.createObjectURL(blob);
    //        const a = document.createElement('a');
    //        a.href = url;
    //        a.download = 'resume_downloaded.pdf';
    //        document.body.appendChild(a);
    //        a.click();
    //        document.body.removeChild(a);
    //    }
    //}


    // downloadRandomResume
    // for testing ONLY
    // fetch api/resumes/random with GET
    // then download it
    async function downloadRandomResume() {
        const response = await fetch(`api/resumes/random`);
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url
            a.download = 'resume_random.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }

    
    }

    // downloadRandomResume
    // for testing ONLY
    // fetch api/resumes/random with GET
    // then download it
    //async function DownloadRandomResume() {
    //    const response = await fetch(`api/resumes/random`);
    //    if (response.ok) {
    //        const blob = await response.blob();
    //        const url = window.URL.createObjectURL(blob);
    //        const a = document.createElement('a');
    //        a.href = url
    //        a.download = 'resume_random.pdf';
    //        document.body.appendChild(a);
    //        a.click();
    //        document.body.removeChild(a);
    //    }
    //}




}

export default FileManagement;
