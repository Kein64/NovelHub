import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function MyPurchases() {
  const token = localStorage.getItem("token");
  const [purchases, setPurchases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadPurchases() {
    try {
      const res = await fetch("/api/user/purchases", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setPurchases(data || []);
      } else {
        toast.error(data.message || "Failed to load purchases.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      toast.error("You must be logged in.");
      return;
    }
    loadPurchases();
  }, []);

  if (isLoading) return <p className="mypurchases-loading">Loading...</p>;

  return (
    <div className="mypurchases-container">
      <h1 className="mypurchases-title">🛒 My Purchased Novels</h1>
      {purchases.length > 0 ? (
        <div className="mypurchases-cards">
          {purchases.map((novel) => (
            <div key={novel._id} className="mypurchases-card">
              <h2 className="mypurchases-card-title">{novel.title}</h2>
              <p className="mypurchases-card-author">By: {novel.author}</p>
              <p className="mypurchases-card-genre">Genre: {novel.genre}</p>
              <Link to={`/novel/${novel._id}`}>
                <button className="mypurchases-read-btn">📖 Read Now</button>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="mypurchases-empty">You haven't purchased any premium novels yet.</p>
      )}
    </div>
  );
}
