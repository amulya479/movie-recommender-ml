import pandas as pd
import json
import ast
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os

print("Downloading TMDB 5000 Movies dataset...")
url = "https://raw.githubusercontent.com/jadianes/data-science-your-way/master/04-recommendation-systems/movies.csv"
# Actually, let's use a very reliable URL or just write code that expects the CSV.
# The previous search found: https://raw.githubusercontent.com/alura-cursos/introducao-a-data-science/aula3/aula3.1/tmdb_5000_movies.csv
url = "https://raw.githubusercontent.com/alura-cursos/introducao-a-data-science/aula3/aula3.1/tmdb_5000_movies.csv"

try:
    movies = pd.read_csv(url)
except Exception as e:
    print(f"Failed to download from Alura repo: {e}")
    # Fallback to a well known dataset format if needed, or fail gracefully
    raise

print("Data loaded. Processing...")
# Typical columns: id, title, overview, genres, keywords
# The Alura one might just have basic columns or translated ones. 
# Let's check its columns if we can, but let's assume standard TMDB 5000 columns.

# Keep essential columns to save memory
columns_to_keep = ['id', 'title', 'overview', 'genres', 'keywords']
missing_cols = [col for col in columns_to_keep if col not in movies.columns]

if missing_cols:
    print(f"Warning: Missing columns {missing_cols}. Will try to proceed with what we have.")
    # If genres/keywords are missing, we'll just use overview or title
    if 'overview' not in movies.columns and 'title' in movies.columns:
        movies['overview'] = movies['title']

# Handle missing values
for col in ['overview', 'genres', 'keywords']:
    if col in movies.columns:
        movies[col] = movies[col].fillna('')

def parse_json_column(text):
    if not text:
        return ""
    try:
        # Some TMDB datasets have JSON like [{"id": 28, "name": "Action"}]
        L = ast.literal_eval(text)
        if isinstance(L, list):
            return " ".join([i['name'] for i in L if 'name' in i])
    except:
        pass
    return text # if it's already a string or parse failed, return as is

if 'genres' in movies.columns:
    movies['genres'] = movies['genres'].apply(parse_json_column)
if 'keywords' in movies.columns:
    movies['keywords'] = movies['keywords'].apply(parse_json_column)

# Create tags
movies['tags'] = ""
if 'overview' in movies.columns:
    movies['tags'] += movies['overview'] + " "
if 'genres' in movies.columns:
    movies['tags'] += movies['genres'] + " "
if 'keywords' in movies.columns:
    movies['tags'] += movies['keywords'] + " "

# Remove empty tag rows
movies = movies[movies['tags'].str.strip().astype(bool)]
movies = movies.reset_index(drop=True)

print(f"Total movies after cleaning: {len(movies)}")

# Use top 2000 movies to keep Vercel memory/size requirements extremely low if needed, 
# but we are precomputing so size doesn't matter for the matrix!
# But for processing time, let's process all.

print("Computing similarity matrix...")
cv = CountVectorizer(max_features=5000, stop_words='english')
vectors = cv.fit_transform(movies['tags']).toarray()

similarity = cosine_similarity(vectors)

print("Extracting top 10 recommendations for each movie...")
recommendations = {}
for i in range(len(movies)):
    movie_id = int(movies.iloc[i]['id'])
    # Get top 10 most similar movies (excluding itself, which is index 0 usually when sorted)
    distances = similarity[i]
    # sort indices by distance in descending order, skip the first one (itself)
    movies_indices = distances.argsort()[::-1][1:11] 
    
    similar_movie_ids = [int(movies.iloc[idx]['id']) for idx in movies_indices]
    recommendations[movie_id] = similar_movie_ids

print("Exporting data to JSON files...")
output_dir = "../movie-recommender/public/data"
os.makedirs(output_dir, exist_ok=True)

# Export movies metadata
movies_meta = movies[['id', 'title']].copy()
# Optionally extract primary genre for styling
movies_meta['genre'] = movies['genres'].apply(lambda x: x.split()[0] if x else "Unknown") if 'genres' in movies.columns else "Unknown"
movies_meta_dict = movies_meta.to_dict('records')

with open(os.path.join(output_dir, 'movies_meta.json'), 'w') as f:
    json.dump(movies_meta_dict, f)

with open(os.path.join(output_dir, 'recommendations.json'), 'w') as f:
    json.dump(recommendations, f)

print("Done! Data exported to", output_dir)
