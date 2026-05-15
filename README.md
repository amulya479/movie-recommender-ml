# 🎬 Cinematic - ML Movie Recommendation System

An end-to-end Machine Learning project that recommends movies based on content similarity. Built with Python (scikit-learn) for the ML pipeline and Next.js for a blazing fast, highly aesthetic frontend and backend API.

## 🚀 Live Demo
> **[Live Demo on Vercel](https://vercel.com/amulya-h-n-s-projects)**

## ✨ Features
- **Machine Learning Powered:** Uses Natural Language Processing (CountVectorizer) and Cosine Similarity to find movies with similar genres, keywords, and overviews.
- **Pre-computed Efficiency:** The ML model runs offline, pre-computing the similarity matrix and exporting lightweight JSON files. This completely bypasses Vercel's 50MB Serverless Function limit while maintaining instant API response times.
- **Premium UI:** A beautifully designed frontend featuring dark mode, glassmorphism, dynamic gradients, and smooth micro-animations.
- **Full-stack Next.js:** Utilizes Next.js App Router for both the React frontend and the backend API routes.

## 📁 Project Structure
- `/ml/`: Contains the Python data science pipeline.
  - `train.py`: Downloads the TMDB 5000 dataset, cleans data, trains the model, and exports recommendations.
- `/movie-recommender/`: The Next.js web application.
  - `/app/api/`: Backend endpoints serving the pre-computed JSON data.
  - `/public/data/`: Where the ML pipeline exports its JSON artifacts.

## 🛠️ Local Development

### 1. Run the ML Pipeline (Optional - Data is already generated)
If you want to re-train the model or use a different dataset:
```bash
cd ml
python -m venv venv
# On Windows: .\venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python train.py
```

### 2. Run the Next.js Web App
```bash
cd movie-recommender
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

## ☁️ Deployment to Vercel
Because we decoupled the heavy Python ML libraries from the production runtime, deploying this to Vercel is extremely easy and fast.

1. Install the Vercel CLI: `npm i -g vercel`
2. Login to Vercel: `vercel login`
3. Navigate to the web app: `cd movie-recommender`
4. Deploy: `vercel --prod`
