import { useState } from "react"

function Home() {

  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const uploadFile = async () => {

    if (!file) {
      alert("Please select CSV file")
      return
    }

    try {

      setLoading(true)

      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch(
        "http://127.0.0.1:5000/upload",
        {
          method: "POST",
          body: formData
        }
      )

      const data = await response.json()

      setResult(data)

    } catch(error) {

      console.log(error)
      alert("Error uploading file")

    } finally {

      setLoading(false)
    }
  }

  return (

    <div>

      {/* HERO */}
      <section className="hero">

        <div className="hero-text">

          <h2>
            AI-Assisted Cancer Biomarker Detection
          </h2>

          <p>
            Upload gene expression datasets to detect biomarkers,
            visualize genomic patterns and receive AI interpretation.
          </p>

          <img
            className="hero-image"
            src="https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=1200&auto=format&fit=crop"
            alt="bio"
          />

          <input
            type="file"
            onChange={handleFileChange}
          />

          <button onClick={uploadFile}>
            Analyze Dataset
          </button>

          {loading && (
            <h3>🧬 Running Analysis...</h3>
          )}

        </div>

      </section>

      {/* RESULTS */}
      {result && (

        <section className="features">

          <div className="card">
            <h3>🧬 Biomarkers</h3>

            <ul>
              {result.biomarkers?.map((gene, index) => (
                <li key={index}>{gene}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>🧠 AI Interpretation</h3>

            <p>
              {result.ai_interpretation}
            </p>
          </div>

          <div className="card">
            <h3>⚠️ Cancer Risk</h3>

            <p>
              {result.risk}
            </p>
          </div>

          <div className="card">
            <h3>📊 Visualizations</h3>

            <a
              href={result.volcano}
              target="_blank"
            >
              <img
                src={result.volcano}
                className="zoom-img"
              />
            </a>

            <br /><br />

            <a
              href={result.heatmap}
              target="_blank"
            >
              <img
                src={result.heatmap}
                className="zoom-img"
              />
            </a>

          </div>

        </section>

      )}

    </div>
  )
}

export default Home