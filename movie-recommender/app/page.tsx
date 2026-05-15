"use client";

import { useState, useEffect, useRef } from "react";

interface Movie {
  id: number;
  title: string;
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch movie list on load
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => setMovies(data))
      .catch((err) => console.error("Failed to load movies:", err));
  }, []);

  useEffect(() => {
    // Close dropdown when clicking outside
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const results = movies.filter((m) =>
        m.title.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 10);
      setFilteredMovies(results);
      setDropdownOpen(true);
    } else {
      setFilteredMovies([]);
      setDropdownOpen(false);
    }
  }, [searchTerm, movies]);

  const handleSelectMovie = async (movie: Movie) => {
    setSearchTerm(movie.title);
    setSelectedMovie(movie);
    setDropdownOpen(false);
    setLoading(true);

    try {
      const res = await fetch(`/api/recommend?id=${movie.id}`);
      const data = await res.json();
      if (data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (err) {
      console.error("Failed to load recommendations:", err);
    } finally {
      setLoading(false);
    }
  };

  const getGradientClass = (id: number) => {
    const num = (id % 5) + 1;
    return `poster-gradient-${num}`;
  };

  return (
    <main className="min-h-screen px-6 py-12 md:py-24 max-w-7xl mx-auto flex flex-col items-center">
      
      {/* Hero Section */}
      <div className="text-center mb-16 space-y-6 w-full max-w-3xl">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Discover Your Next <br/>
          <span className="gradient-text">Favorite Movie</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400">
          Powered by Machine Learning. Search for a movie you love, and we'll recommend 10 similar masterpieces you shouldn't miss.
        </p>

        {/* Search Bar */}
        <div className="relative w-full mt-8" ref={dropdownRef}>
          <div className="relative glass rounded-2xl flex items-center p-2 focus-within:ring-2 focus-within:ring-primary transition-all">
            <svg className="w-6 h-6 text-slate-400 ml-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search for a movie (e.g., Avatar, The Dark Knight)..."
              className="w-full bg-transparent border-none outline-none text-lg text-white placeholder-slate-500 py-3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => { if (searchTerm) setDropdownOpen(true); }}
            />
            {searchTerm && (
              <button 
                onClick={() => { setSearchTerm(''); setDropdownOpen(false); }}
                className="mr-4 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {dropdownOpen && filteredMovies.length > 0 && (
            <div className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
              {filteredMovies.map((m) => (
                <div
                  key={m.id}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-800/50 transition-colors border-b border-slate-700/50 last:border-0 flex items-center"
                  onClick={() => handleSelectMovie(m)}
                >
                  <span className="font-medium text-slate-200">{m.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      {selectedMovie && (
        <div className="w-full mt-8 animate-in fade-in duration-500">
          <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
            <h2 className="text-2xl md:text-3xl font-bold">
              Because you liked <span className="text-primary">{selectedMovie.title}</span>
            </h2>
            {loading && <div className="loader"></div>}
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {recommendations.map((rec) => (
                <div key={rec.id} className="glass-card rounded-2xl overflow-hidden flex flex-col group cursor-pointer">
                  {/* Dynamic Gradient Poster */}
                  <div className={`w-full aspect-[2/3] ${getGradientClass(rec.id)} flex items-center justify-center p-6 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300"></div>
                    <h3 className="text-2xl font-bold text-white text-center z-10 leading-tight drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                      {rec.title}
                    </h3>
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-slate-200 truncate" title={rec.title}>
                      {rec.title}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">Recommended</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !loading && (
              <div className="text-center text-slate-400 py-12 glass rounded-2xl">
                No recommendations found. Try another movie!
              </div>
            )
          )}
        </div>
      )}
    </main>
  );
}
