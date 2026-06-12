function Workflow() {

  return (

    <div className="page">

      <h1>🧬 Analysis Workflow</h1>

      <div className="workflow-container">

        <div className="step">
          1️⃣ Upload Gene Expression Dataset
        </div>

        <div className="arrow">↓</div>

        <div className="step">
          2️⃣ Data Preprocessing
        </div>

        <div className="arrow">↓</div>

        <div className="step">
          3️⃣ Biomarker Detection
        </div>

        <div className="arrow">↓</div>

        <div className="step">
          4️⃣ Heatmap & Volcano Plot
        </div>

        <div className="arrow">↓</div>

        <div className="step">
          5️⃣ AI Biological Interpretation
        </div>

      </div>

    </div>
  )
}

export default Workflow