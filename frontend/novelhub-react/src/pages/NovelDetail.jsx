import { useParams, Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";

const TEXT_PAGE_SIZE = 1000;
const CHAPTER_REGEX = /^(Chapter \d+(?:\s*[:-]).*|—\s*CHAPTER [A-Z ]+\s*—)$/gmi;

export default function NovelDetail() {
  const { id } = useParams();
  const [novel, setNovel] = useState(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [recPage, setRecPage] = useState(1);
  const [recTotalPages, setRecTotalPages] = useState(1);
  const iframeRef = useRef(null);
  const [textPage, setTextPage] = useState(1);
  const [chapters, setChapters] = useState([]);
  const [chapterPage, setChapterPage] = useState(1);
  const [loadingTxt, setLoadingTxt] = useState(false);
  const [purchases, setPurchases] = useState([]);
  const [isPurchasing, setIsPurchasing] = useState(false);

  const token = localStorage.getItem("token");

  async function loadNovel() {
    try {
      const res = await fetch(`/api/novels/${id}`);
      const data = await res.json();
      setNovel(data);
      setIsLoading(false);
      loadRecommendations(id, 1);
      
      if (token) {
        try {
          await fetch("/api/usage/track", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              novelId: id,
              action: "view"
            }),
          });
        } catch (err) {
          console.log("Usage tracking failed:", err);
        }
      }
    } catch (err) {
      toast.error("Failed to load novel.");
      setIsLoading(false);
    }
  }

  async function loadRecommendations(novelId, page) {
    try {
      const res = await fetch(
        `/api/novels/${novelId}/recommend?page=${page}&limit=3`
      );
      const result = await res.json();
      if (res.ok) {
        setRecommendations(result.recommendations || []);
        setRecTotalPages(result.totalPages || 1);
        setRecPage(result.currentPage || 1);
      } else {
        toast.warn(result.message || "No recommendations available.");
      }
    } catch (err) {
      toast.error("Failed to fetch recommendations.");
    }
  }

  useEffect(() => {
    async function loadPurchases() {
      if (!token) return;
      try {
        const res = await fetch("/api/user/purchases", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setPurchases(data.map((n) => n._id));
      } catch {}
    }
    loadPurchases();
  }, [token]);

  useEffect(() => {
    if (id) loadNovel();
  }, [id]);

  useEffect(() => {
    async function loadTxt() {
      if (novel && novel.content && novel.content.endsWith('.txt')) {
        setLoadingTxt(true);
        try {
          const res = await fetch(novel.content);
          const txt = await res.text();
          const matches = [...txt.matchAll(CHAPTER_REGEX)];
          let chapterArr = [];
          if (matches.length > 0) {
            for (let i = 0; i < matches.length; i++) {
              const start = matches[i].index;
              const end = (i + 1 < matches.length) ? matches[i + 1].index : txt.length;
              chapterArr.push(txt.slice(start, end).trim());
            }
          } else {
            chapterArr = [txt];
          }
          setChapters(chapterArr);
          setChapterPage(1);
        } catch (e) {
          toast.error('Failed to load novel text file.');
        }
        setLoadingTxt(false);
      }
    }
    loadTxt();
  }, [novel]);

  async function submitReview(e) {
    e.preventDefault();
    if (!token) {
      toast.warn("You must be logged in to submit a review.");
      return;
    }
    try {
      const response = await fetch(`/api/novels/${id}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: Number(newRating),
          comment: newComment,
        }),
      });
      const result = await response.json();
      if (response.ok) {
        toast.success("Review submitted!");
        setNewRating(0);
        setNewComment("");
        loadNovel();
        
        try {
          await fetch("/api/usage/track", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              novelId: id,
              action: "review"
            }),
          });
        } catch (err) {
          console.log("Usage tracking failed:", err);
        }
      } else {
        toast.error(result.message || "Failed to submit review");
      }
    } catch (err) {
      toast.error("Something went wrong while submitting review.");
    }
  }

  function changeRecPage(newPage) {
    if (newPage >= 1 && newPage <= recTotalPages) {
      loadRecommendations(id, newPage);
    }
  }

  function goFullscreen() {
    const iframe = iframeRef.current;
    if (iframe) {
      if (iframe.requestFullscreen) {
        iframe.requestFullscreen();
      } else if (iframe.webkitRequestFullscreen) {
        iframe.webkitRequestFullscreen();
      } else if (iframe.msRequestFullscreen) {
        iframe.msRequestFullscreen();
      }
    }
  }

  if (isLoading) return <p className="novel-detail-loading">Loading novel...</p>;
  if (!novel) return <p className="novel-detail-notfound">Novel not found.</p>;

  const isPdf = novel.content?.toLowerCase().endsWith(".pdf");
  const isTxt = novel.content?.toLowerCase().endsWith(".txt");
  const isPremium = novel.premium;
  const isPurchased = purchases.includes(novel._id);
  const isAdminOrAuthor = localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "author";

  return (
    <div className="novel-detail-container">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: 160, height: 240, borderRadius: '0.5rem', overflow: 'hidden', background: '#eaf6ff', marginBottom: '1.5rem', boxShadow: '0 2px 12px #38b6ff22' }}>
          <img
            src={novel.cover || '/covers/default.jpg'}
            alt={novel.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <h1 className="novel-detail-title">{novel.title}</h1>
      </div>
      <p className="novel-detail-author"><strong>Author:</strong> {novel.author}</p>
      <p className="novel-detail-genre"><strong>Genre:</strong> {novel.genre}</p>
      <p className="novel-detail-rating">⭐ Average Rating: {novel.averageRating?.toFixed(1) || 0}</p>
      {novel.description && (
        <p className="novel-detail-desc"><strong>Description:</strong> {novel.description}</p>
      )}
      {isPremium && !isPurchased && !isAdminOrAuthor ? (
        <div style={{ margin: '2rem 0', textAlign: 'center' }}>
          <p>This is a premium novel. Please purchase to unlock the content.</p>
          <button
            className="novel-detail-submit-btn"
            disabled={isPurchasing}
            onClick={async () => {
              setIsPurchasing(true);
              try {
                const res = await fetch(`/api/user/purchases/${novel._id}`, {
                  method: "POST",
                  headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) {
                  toast.success("Purchase successful! You can now read the novel.");
                  setPurchases((prev) => [...prev, novel._id]);
                  
                  try {
                    await fetch("/api/usage/track", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                      },
                      body: JSON.stringify({
                        novelId: novel._id,
                        action: "purchase"
                      }),
                    });
                  } catch (err) {
                    console.log("Usage tracking failed:", err);
                  }
                } else {
                  toast.error(data.message || "Purchase failed");
                }
              } catch {
                toast.error("Purchase failed");
              }
              setIsPurchasing(false);
            }}
          >
            {isPurchasing ? "Processing..." : "Buy Now (Mock $1)"}
          </button>
        </div>
      ) : (
        <div style={{ margin: '2rem 0', textAlign: 'center' }}>
          <Link to={`/read/${novel._id}`} className="novel-read-button" style={{ fontSize: '1.2rem', padding: '0.7rem 2.5rem' }}>
            📖 Read
          </Link>
        </div>
      )}
      <div className="novel-detail-review-form">
        <h2 className="novel-detail-review-title">Leave a Review:</h2>
        <form onSubmit={submitReview}>
          <label className="novel-detail-review-label">
            Rating (1–5):
            <input
              type="number"
              min="1"
              max="5"
              required
              value={newRating}
              onChange={(e) => setNewRating(e.target.value)}
              className="novel-detail-rating-input"
            />
          </label>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Your comment..."
            className="novel-detail-comment-input"
          />
          <button type="submit" className="novel-detail-submit-btn">
            Submit Review
          </button>
        </form>
      </div>
      <div className="novel-detail-reviews">
        <h2 className="novel-detail-reviews-title">📝 Reviews:</h2>
        {novel.reviews && novel.reviews.length > 0 ? (
          novel.reviews.map((review, idx) => (
            <div key={idx} className="novel-detail-review-item">
              <p>
                <strong>{review.username || "Anonymous"}</strong> rated it{' '}
                <span className="novel-detail-review-star">⭐ {review.rating}</span>
              </p>
              {review.comment && <p className="novel-detail-review-comment">{review.comment}</p>}
            </div>
          ))
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
      <div className="novel-detail-recommendations">
        <h2 className="novel-detail-recommend-title">🔎 Recommended Novels</h2>
        {recommendations.length > 0 ? (
          <ul className="novel-detail-recommend-list">
            {recommendations.map((rec) => (
              <li key={rec._id}>
                <Link to={`/novel/${rec._id}`} className="novel-detail-recommend-link">
                  {rec.title} by {rec.author} ({rec.genre})
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>No similar novels found.</p>
        )}
        {recTotalPages > 1 && (
          <div className="novel-detail-recommend-pagination">
            <button
              onClick={() => changeRecPage(recPage - 1)}
              disabled={recPage === 1}
              className="novel-detail-recommend-pagebtn"
            >
              ← Prev
            </button>
            <span className="novel-detail-recommend-pagenum">{recPage} / {recTotalPages}</span>
            <button
              onClick={() => changeRecPage(recPage + 1)}
              disabled={recPage === recTotalPages}
              className="novel-detail-recommend-pagebtn"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
