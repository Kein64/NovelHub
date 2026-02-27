import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function Library() {
  const [novels, setNovels] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const fetchNovels = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/novels?search=${search}&page=${page}&limit=6&sort=${sortBy}&order=${order}`
      );
      const result = await response.json();
      setNovels(result.data || []);
      setTotalPages(result.totalPages || 1);
    } catch (err) {
      toast.error("Failed to load novels.");
    }
  }, [search, page, sortBy, order]);

  useEffect(() => {
    fetchNovels();
  }, [fetchNovels]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const toggleOrder = () => {
    setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const goToPrev = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const goToNext = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  return (
    <div className="library-container">
      <div className="search-sort-controls">
        <input
          type="text"
          value={search}
          onChange={handleSearch}
          placeholder="Search by title, author, or genre..."
          className="search-input"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="createdAt">Newest</option>
          <option value="title">Title</option>
          <option value="genre">Genre</option>
          <option value="averageRating">Ratings</option>
        </select>
        <button onClick={toggleOrder} className="order-toggle">
          {order === "asc" ? "⬆ ASC" : "⬇ DESC"}
        </button>
      </div>

      <div className="novel-cards">
        {novels.length > 0 ? (
          novels.map((novel) => (
            <div key={novel._id} className="novel-card">
              <div className="novel-cover-container">
                <img
                  src={novel.cover || "https://via.placeholder.com/100x140?text=No+Cover"}
                  alt={novel.title}
                  className="novel-cover"
                  loading="lazy"
                />
              </div>
              <div className="novel-info">
                <div>
                  <h2 className="novel-title">{novel.title}</h2>
                  <div className="novel-genres">
                    {novel.genre.split(",").map((tag, i) => (
                      <span key={i} className="novel-genre-tag">
                        #{tag.trim()}
                      </span>
                    ))}
                  </div>
                  <p className="novel-rating">
                    ⭐ {novel.averageRating?.toFixed(1) || "0.0"}
                  </p>
                  {novel.premium && (
                    <p className="novel-premium">🔒 Premium</p>
                  )}
                </div>
                <Link to={`/novel/${novel._id}`} className="novel-read-link">
                  <button className="novel-read-button">
                    📖 Read
                  </button>
                </Link>
              </div>
            </div>
          ))
        ) : (
          <p className="novel-empty">No novels found.</p>
        )}
      </div>

      <div className="pagination-controls">
        <button
          onClick={goToPrev}
          disabled={page <= 1}
          className="pagination-btn"
        >
          ← Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={goToNext}
          disabled={page >= totalPages}
          className="pagination-btn"
        >
          Next →
        </button>
      </div>
    </div>
  );
} 