import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [showOverlay, setShowOverlay] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowOverlay(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  function goToLibrary() {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/library");
    } else {
      navigate("/login?redirect=/library");
    }
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {showOverlay && (
        <div className="home-entry-overlay">
          <div className="home-entry-logo">
            <img src="/logo.svg" alt="NovelHub Logo" style={{ width: 90, height: 90 }} />
            <span className="home-entry-brand">NovelHub</span>
          </div>
        </div>
      )}
      <div className="home-landing-container" style={{ opacity: showOverlay ? 0 : 1, transition: 'opacity 0.7s cubic-bezier(.4,0,.2,1)' }}>
        <h1 className="home-landing-title">Welcome to NovelHub!</h1>
        <p className="home-landing-desc">Your gateway to a world of novels. Browse, read, and enjoy!</p>
        <button className="home-landing-library-btn" onClick={goToLibrary}>Go to Library</button>
      </div>
    </div>
  );
}
