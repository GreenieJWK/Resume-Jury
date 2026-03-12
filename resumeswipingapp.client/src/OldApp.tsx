import { useEffect, useRef, useState } from 'react';
import './OldApp.css';

interface Forecast {
    date: string;
    temperatureC: number;
    temperatureF: number;
    summary: string;
}

function App() {
    const [forecasts, setForecasts] = useState<Forecast[]>();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null); // PING ADDED

    useEffect(() => {
        populateWeatherData();
    }, []);

    const contents = forecasts === undefined
        ? <p><em>Loading... Please refresh once the ASP.NET backend has started. See <a href="https://aka.ms/jspsintegrationreact">https://aka.ms/jspsintegrationreact</a> for more details.</em></p>
        : <table className="table table-striped" aria-labelledby="tableLabel">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Temp. (C)</th>
                    <th>Temp. (F)</th>
                    <th>Summary</th>
                </tr>
            </thead>
            <tbody>
                {forecasts.map(forecast =>
                    <tr key={forecast.date}>
                        <td>{forecast.date}</td>
                        <td>{forecast.temperatureC}</td>
                        <td>{forecast.temperatureF}</td>
                        <td>{forecast.summary}</td>
                    </tr>
                )}
            </tbody>
        </table>;

    return (
        <div>
            <h1 id="tableLabel">Weather forecast</h1>
            <p>This component demonstrates fetching data from the server.</p>
            {/* FILE STUFF PING ADDED BELOW */}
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
                <button onClick={() => downloadRandomResume()} style={{ marginLeft: '0.5rem' }}>
                    Download Random Resume
                </button>
                {selectedFile && <span style={{ marginLeft: '0.5rem' }}>{selectedFile.name}</span>}
                {uploadStatus && <div>{uploadStatus}</div>}
            </div>

            {contents}
        </div>
    );

    async function populateWeatherData() {
        const response = await fetch('weatherforecast');
        if (response.ok) {
            const data = await response.json();
            setForecasts(data);
        }
    }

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

        const response = await fetch('api/resumes/upload', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const result = await response.json();
            setUploadStatus(`Uploaded. Id: ${result.id}`);
            setSelectedFile(null);
        } else {
            setUploadStatus('Upload failed.');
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

}

export default App;