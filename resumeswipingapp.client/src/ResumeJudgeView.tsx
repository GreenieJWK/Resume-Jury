const ResumeJudgeView = () => {
  return (

      <div className="container">
          
          <embed className="pdfViewer" src="Resume.pdf" type="application/pdf"/>
          
          <button id="toss" className="button" onClick={handleToss}>Toss</button>
          <button id="pass" className="button" onClick={handlePass}>Pass</button>
      </div >
  )
}


function handleToss() {
    console.log("Toss button clicked");
}
function handlePass() {
    console.log("Pass button clicked");
}

export default ResumeJudgeView;