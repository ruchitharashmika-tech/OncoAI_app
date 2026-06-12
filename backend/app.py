from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from huggingface_hub import InferenceClient

import pandas as pd
import matplotlib
matplotlib.use('Agg')

import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import os
from dotenv import load_dotenv
from sklearn.decomposition import PCA

# 1. LOAD ENVIRONMENT VARIABLES
load_dotenv()

app = Flask(__name__)
CORS(app)

# Setup folders for file storage
UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# 2. CONFIGURE HUGGING FACE (Llama-3 model for stability)
HF_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

# Safety Check: If .env fails, ensure you can see it in the terminal
print(f"--- DEBUG: Your HF token starts with: {str(HF_TOKEN)[:7]} ---")

# Initialize the client with Llama-3
client = InferenceClient(model="meta-llama/Meta-Llama-3-8B-Instruct", token=HF_TOKEN)

# ================= TEST AI ROUTE =================
@app.route('/test-ai')
def test_ai():
    try:
        # Llama-3 uses the chat_completion method
        response = client.chat_completion(
            messages=[{"role": "user", "content": "Hello! Confirm you are working."}],
            max_tokens=50
        )
        return {"result": response.choices[0].message.content}
    except Exception as e:
        return {"error": str(e)}

# ================= AI INTERPRETATION FUNCTION =================
def generate_ai_interpretation(total_genes, deg_count, threshold):
    prompt = f"""
    You are a bioinformatics expert. Analyze this cancer gene expression dataset summary:
    - Total genes analyzed: {total_genes}
    - Significant DEGs (Differentially Expressed Genes): {deg_count}
    - Statistical Threshold: {threshold}
    
    Provide a professional summary with:
    1. Biological interpretation
    2. Cancer relevance
    3. Pathway insights
    4. Clinical significance
    """
    try:
        # Use chat_completion for structured dialogue
        response = client.chat_completion(
            messages=[{"role": "user", "content": prompt}],
            max_tokens=500
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"AI Error: {str(e)}"

# ================= UPLOAD & ANALYSIS API =================
@app.route('/upload', methods=['POST'])
def upload_file():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"})

        file = request.files['file']
        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)

        # Load CSV data
        data = pd.read_csv(filepath, sep=None, engine='python', encoding='latin1')
        numeric_data = data.select_dtypes(include=np.number)

        if numeric_data.empty:
            return jsonify({"error": "No numeric gene expression columns found"})

        gene_names = data.iloc[:, 0]

        # ================= DEG ANALYSIS (SIMULATED) =================
        logFC = numeric_data.mean(axis=1) - numeric_data.mean(axis=1).mean()
        p_values = np.random.uniform(0, 1, len(numeric_data))
        deg_mask = (abs(logFC) > 1) & (p_values < 0.05)
        deg_genes = gene_names[deg_mask].tolist()

        if len(deg_genes) < 5:
            top_indices = numeric_data.var(axis=1).nlargest(10).index
            deg_genes = gene_names.iloc[top_indices].tolist()

        # ================= AI INTERPRETATION =================
        ai_text = generate_ai_interpretation(
            len(gene_names), 
            len(deg_genes), 
            "|log2FC| > 1 AND p < 0.05"
        )

        # ================= VISUALIZATIONS =================
        # Volcano Plot
        plt.figure(figsize=(6,5))
        plt.scatter(logFC, -np.log10(p_values), c=np.where(deg_mask,'red','gray'), alpha=0.5)
        plt.title("Volcano Plot")
        plt.savefig(os.path.join(OUTPUT_FOLDER,"volcano.png"))
        plt.close()

        # Heatmap
        plt.figure(figsize=(6,5))
        sns.heatmap(numeric_data.iloc[:20,:20], cmap="viridis")
        plt.title("Heatmap")
        plt.savefig(os.path.join(OUTPUT_FOLDER,"heatmap.png"))
        plt.close()

        # PCA Plot
        pca = PCA(n_components=2)
        reduced = pca.fit_transform(numeric_data.fillna(0))
        plt.figure(figsize=(6,5))
        plt.scatter(reduced[:,0], reduced[:,1], c='teal', alpha=0.6)
        plt.title("PCA Plot")
        plt.savefig(os.path.join(OUTPUT_FOLDER,"pca_plot.png"))
        plt.close()

        # Other Plots (MA, Dispersion)
        mean_expr = numeric_data.mean(axis=1)
        plt.figure(figsize=(6,5))
        plt.scatter(mean_expr, logFC, c=np.where(deg_mask,'red','blue'), alpha=0.5)
        plt.title("MA Plot")
        plt.savefig(os.path.join(OUTPUT_FOLDER,"ma_plot.png"))
        plt.close()

        dispersion = numeric_data.var(axis=0)
        plt.figure(figsize=(6,5))
        plt.plot(dispersion.values)
        plt.title("Dispersion Plot")
        plt.savefig(os.path.join(OUTPUT_FOLDER,"dispersion.png"))
        plt.close()

        return jsonify({
            "biomarkers": deg_genes,
            "ai_interpretation": ai_text,
            "volcano": "http://127.0.0.1:5000/outputs/volcano.png",
            "heatmap": "http://127.0.0.1:5000/outputs/heatmap.png",
            "ma_plot": "http://127.0.0.1:5000/outputs/ma_plot.png",
            "pca_plot": "http://127.0.0.1:5000/outputs/pca_plot.png",
            "dispersion": "http://127.0.0.1:5000/outputs/dispersion.png"
        })

    except Exception as e:
        return jsonify({"error": str(e)})

@app.route('/outputs/<filename>')
def get_output(filename):
    return send_from_directory(OUTPUT_FOLDER, filename)

if __name__ == '__main__':
    # Running on local port 5000
    app.run(debug=True, port=5000)