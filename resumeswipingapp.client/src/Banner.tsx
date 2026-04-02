import { Link } from 'react-router-dom'


const Banner = () => {

    return (
        <div id="Banner">

            <h1 id="BannerAppName">Resume Swipping App</h1>


           

            <div id="LeftBannerButtons">
                <nav>
                    <Link className="Button" id="BannerHomeButton" to="/">Home</Link>
                </nav>
            </div>

            <div id="RightBannerButtons">
                <nav>
                    <Link className="Button" id="BannerAccountButton" to="/Account">Account</Link>
                </nav>

                
                <nav>
                    <Link className="Button" id="BannerResumesButton" to="/MyResumes">MyResumes</Link>
                </nav>
            </div>

        </div>
    )
}


export default Banner