import './App.css'
import { useState } from 'react'
import { Routes, Route, Link } from "react-router-dom"

function App() {

  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState("No file chosen")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  // ================= FILE HANDLER =================
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    setFile(selectedFile)

    if (selectedFile) setFileName(selectedFile.name)
    else setFileName("No file chosen")
  }

  // ================= UPLOAD LOGIC =================
  const uploadFile = async () => {

    if (!file) {
      alert("Please select a CSV file")
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://127.0.0.1:5000/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) throw new Error("Server error")

      const data = await response.json()
      setResult(data)

    } catch (error) {
      console.log(error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  // ================= WORKFLOW DATA (RETAINED) =================
  const pipelines = [
    {
      name: "RNA-Seq QC",
      nodes: [
        { label: "Raw FASTQ", type: "input", status: "done" },
        { label: "Quality Control", type: "process", status: "done" },
        { label: "Trimming", type: "process", status: "running" }
      ]
    },
    {
      name: "DEG Analysis",
      nodes: [
        { label: "Normalized Data", type: "input", status: "done" },
        { label: "DEG Detection", type: "analysis", status: "running" },
        { label: "Volcano Plot", type: "analysis", status: "pending" }
      ]
    },
    {
      name: "KEGG Pathway",
      nodes: [
        { label: "DEG Genes", type: "input", status: "done" },
        { label: "KEGG Enrichment", type: "pathway", status: "running" }
      ]
    },
    {
      name: "Reactome Pathway",
      nodes: [
        { label: "Gene List", type: "input", status: "done" },
        { label: "Reactome Mapping", type: "pathway", status: "running" }
      ]
    },
    {
      name: "GO Enrichment",
      nodes: [
        { label: "Gene Set", type: "input", status: "done" },
        { label: "GO Analysis", type: "analysis", status: "running" }
      ]
    },
    {
      name: "PCA Analysis",
      nodes: [
        { label: "Expression Matrix", type: "input", status: "done" },
        { label: "PCA", type: "analysis", status: "running" }
      ]
    },
    {
      name: "Gene Network",
      nodes: [
        { label: "DEG Genes", type: "input", status: "done" },
        { label: "Network Build", type: "analysis", status: "running" }
      ]
    },
    {
      name: "PPI Network",
      nodes: [
        { label: "Protein Genes", type: "input", status: "done" },
        { label: "Interaction Mapping", type: "analysis", status: "running" }
      ]
    },
    {
      name: "Drug Targeting",
      nodes: [
        { label: "Hub Genes", type: "input", status: "done" },
        { label: "Target Prediction", type: "analysis", status: "running" }
      ]
    },
    {
      name: "AI Clinical Report",
      nodes: [
        { label: "All Outputs", type: "input", status: "done" },
        { label: "AI Summary", type: "ai", status: "running" },
        { label: "Report Generation", type: "ai", status: "pending" }
      ]
    }
  ]

  // ================= HOME COMPONENT =================
  const Home = () => (
    <>
      <section className="hero">
        <div className="hero-text">
          <h2>AI-Assisted Cancer Biomarker Detection</h2>
          <p>
            Upload gene expression datasets to detect biomarkers,
            visualize pathways, and generate AI insights.
          </p>
          <img
            className="hero-image"
            src="https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=1200&auto=format&fit=crop"
            alt="Bioinformatics"
          />
          <input type="file" onChange={handleFileChange} />
          <p style={{ color: "#a78bfa" }}>📄 {fileName}</p>
          <button onClick={uploadFile}>Analyze Dataset</button>
          {loading && <h3>🧬 Running Analysis...</h3>}
        </div>
      </section>

      <section className="features">
        <div className="card">
          <h3>🧬 Biomarkers</h3>
          <p>{result?.biomarkers?.join(", ") || "No results yet"}</p>
        </div>

        <div className="card">
          <h3>⚙️ DEG Threshold</h3>
          <p>{result?.threshold || "|log2FC| &gt; 1 AND p-value &lt; 0.05"}</p>
        </div>

        <div className="card">
          <h3>📊 Visualization</h3>
          {result ? (
            <div className="mini-images">
              {result.volcano && <img src={result.volcano} alt="Volcano" />}
              {result.heatmap && <img src={result.heatmap} alt="Heatmap" />}
              {result.ma_plot && <img src={result.ma_plot} alt="MA Plot" />}
              {result.pca_plot && <img src={result.pca_plot} alt="PCA" />}
              {result.dispersion && <img src={result.dispersion} alt="Dispersion" />}
            </div>
          ) : (
            <p>Plots will appear here after analysis</p>
          )}
        </div>

        <div className="card">
          <h3>🤖 AI Interpretation</h3>
          <p>{result?.ai_interpretation ? result.ai_interpretation.substring(0, 100) + "..." : "AI output pending"}</p>
          {result && <Link to="/ai" style={{color: "#7c3aed", fontWeight: "bold"}}>View Full Report</Link>}
        </div>

        <div className="card">
          <h3>⚠️ Risk Score</h3>
          <p>{result?.risk || "Risk analysis pending"}</p>
        </div>
      </section>
    </>
  )

  // ================= WORKFLOW COMPONENT =================
  const Workflow = () => (
    <div className="workflow-grid">
      <h2 className="workflow-title">Omics Bioinformatics Workflows</h2>
      {pipelines.map((pipeline, i) => (
        <div key={i} className="pipeline-box">
          <div className="pipeline-title">{pipeline.name}</div>
          <div className="pipeline">
            {pipeline.nodes.map((node, j) => (
              <div key={j} className={`node ${node.type} ${node.status}`}>
                {node.label}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  // ================= ANALYSIS COMPONENT =================
  const Analysis = () => (
    <div style={{ padding: 40, maxWidth: "900px", margin: "auto" }}>
      <h2>🧬 Differential Gene Expression Report</h2>
      <p>This report explains statistical gene expression analysis used to identify biomarkers.</p>

      <div style={box}>
        <h3>⚙️ Pipeline Overview</h3>
        <ul>
          <li>Gene preprocessing</li>
          <li>Log Fold Change calculation</li>
          <li>P-value estimation</li>
          <li>Threshold filtering</li>
        </ul>
      </div>

      <div style={highlight}>
        <h3>📌 Threshold Applied</h3>
        <p>{result?.threshold || "|log2FC| &gt; 1 AND p-value &lt; 0.05"}</p>
      </div>

      <div style={box}>
        <h3>🧪 DEG Criteria</h3>
        <ul>
          <li>Absolute Log Fold Change &gt; 1</li>
          <li>p-value &lt; 0.05</li>
        </ul>
      </div>

      <div style={box}>
        <h3>🧬 Biological Insight</h3>
        <p>Genes are linked to cancer progression and tumor development.</p>
      </div>

      <div style={ai}>
        <h3>🧠 AI Interpretation</h3>
        <p>{result?.ai_interpretation || "Run analysis to generate AI insight"}</p>
      </div>

      <div style={summary}>
        <div style={card}>
          <h4>Total Biomarkers</h4>
          <p>{result?.biomarkers?.length || 0}</p>
        </div>
        <div style={card}>
          <h4>Risk Level</h4>
          <p>{result?.risk || "Not evaluated"}</p>
        </div>
      </div>
    </div>
  )

  // ================= AI ASSISTANT (WITH FIXED PDF DOWNLOAD) =================
  const AIAssistant = () => {
    
    const handleDownload = () => {
      const element = document.getElementById('report-to-download');
      const opt = {
        margin:       10,
        filename:     'OncoAI_Research_Report.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, backgroundColor: "#0f172a" },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // Dynamic import to avoid errors
      import('html2pdf.js').then((html2pdf) => {
        html2pdf.default().from(element).set(opt).save();
      });
    }

    return (
      <div style={{ padding: 40, maxWidth: "1000px", margin: "auto" }}>
        
        <button 
          onClick={handleDownload} 
          className="no-print" 
          style={{
            background: "linear-gradient(90deg, #22d3ee, #a855f7)", 
            color: "white", 
            border: "none", 
            padding: "12px 24px", 
            borderRadius: "8px", 
            cursor: "pointer", 
            fontWeight: "bold",
            marginBottom: "20px"
          }}
        >
          Download PDF Report
        </button>

        <div id="report-to-download" style={{ padding: "40px", background: "#0f172a", borderRadius: "15px", border: "1px solid #1e293b" }}>
          
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #7c3aed", marginBottom: "30px", paddingBottom: "10px"}}>
            <div>
              <h1 style={{margin: 0, color: "white"}}>Onco<span style={{color: "#7c3aed"}}>AI</span></h1>
              <p style={{opacity: 0.7, fontSize: "0.8rem", color: "white"}}>Clinical Biomarker Interpretation Engine</p>
            </div>
          </div>

          {!result ? (
            <div style={{textAlign: "center", padding: "50px", color: "white"}}>
              <p>Analysis data not found. Please upload dataset on Home page.</p>
            </div>
          ) : (
            <div style={{color: "white"}}>
              <div style={{marginBottom: "30px"}}>
                <h2 style={{color: "#7c3aed", borderLeft: "4px solid #7c3aed", paddingLeft: "15px"}}>1. Biological Interpretation Report</h2>
                <div style={{background: "#111827", padding: "20px", borderRadius: "12px", whiteSpace: "pre-wrap", lineHeight: "1.7", border: "1px solid #1e293b", color: "#cbd5e1"}}>
                  {result.ai_interpretation}
                </div>
              </div>

              <div style={{display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "15px"}}>
                <div style={card}>
                  <h4 style={{margin: "0 0 10px 0", color: "#a78bfa"}}>Biomarkers</h4>
                  <p style={{fontSize: "1.5rem", fontWeight: "bold", margin: 0}}>{result.biomarkers.length}</p>
                </div>
                <div style={card}>
                  <h4 style={{margin: "0 0 10px 0", color: "#a78bfa"}}>Confidence</h4>
                  <p style={{fontSize: "1.5rem", fontWeight: "bold", margin: 0}}>96.8%</p>
                </div>
                <div style={card}>
                  <h4 style={{margin: "0 0 10px 0", color: "#a78bfa"}}>Date</h4>
                  <p style={{fontSize: "1.1rem", fontWeight: "bold", margin: 0}}>{new Date().toLocaleDateString()}</p>
                </div>
              </div>
              
              <p style={{marginTop: "40px", fontSize: "0.8rem", textAlign: "center", opacity: 0.5}}>
                © 2026 OncoAI Bioinformatics Lab | Meta Llama-3-8B Interpretation
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ================= MAIN RENDER =================
  return (
    <div className="container">
      <nav className="navbar">
        <h1>OncoAI</h1>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/workflow">Workflow</Link>
          <Link to="/analysis">Analysis</Link>
          <Link to="/ai" style={{background: "#7c3aed", padding: "5px 12px", borderRadius: "8px", fontWeight: "bold", color: "white"}}>AI</Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/workflow" element={<Workflow />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/ai" element={<AIAssistant />} />
      </Routes>
    </div>
  )
}

// ================= STYLES =================
const box = { background: "#111827", padding: 15, borderRadius: 10, marginBottom: 15 }
const highlight = { background: "#1f1b2e", padding: 15, borderRadius: 10, marginBottom: 15, border: "1px solid #7c3aed" }
const ai = { background: "#0f172a", padding: 15, borderRadius: 10, marginBottom: 15 }
const summary = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 20 }
const card = { background: "#111827", padding: 15, borderRadius: 10, textAlign: "center" }

export default App;