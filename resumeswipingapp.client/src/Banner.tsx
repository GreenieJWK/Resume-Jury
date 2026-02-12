

const Banner = () => {

    return (
        <div id="Banner">

            <h1 id="BannerAppName">Resume Swipping App</h1>

            <div id="LeftBannerButtons">
                <button id="BannerHomeButton" onClick={HandleHomeButton}>
                    Home
                </button>
            </div>

            <div id="RightBannerButtons">
                <button id="BannerAccountButton" onClick={HandleAccountButton}>
                    Account
                </button>

                <button id="BannerResumesButton" onClick={HandleMyResumesButton}>
                    My Resumes
                </button>
            </div>

        </div>
    )
}

function HandleHomeButton()
{
    window.location.href = 'https://localhost:57847/src/UploadResumePage.html';
}

function HandleAccountButton() {
    window.location.href = 'https://localhost:57847/src/AccountPage.html';
}

function HandleMyResumesButton() {
    window.location.href = 'https://localhost:57847/src/ShowUploadedResumes.html';
}

export default Banner