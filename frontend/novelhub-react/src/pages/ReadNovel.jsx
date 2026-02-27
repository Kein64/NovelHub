import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";

const TEXT_PAGE_SIZE = 1000;
const CHAPTER_REGEX = /^(Chapter \d+(?:\s*[:-]).*|—\s*CHAPTER [A-Z ]+\s*—)$/gmi;

export default function ReadNovel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [novel, setNovel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [isPremium, setIsPremium] = useState(false);
  const [isPurchased, setIsPurchased] = useState(false);
  const [isAdminOrAuthor, setIsAdminOrAuthor] = useState(false);
  const [loadingTxt, setLoadingTxt] = useState(false);
  const [chapters, setChapters] = useState([]);
  const [chapterPage, setChapterPage] = useState(1);
  const [textPage, setTextPage] = useState(1);
  const iframeRef = useRef(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    async function loadNovel() {
      try {
        const res = await fetch(`/api/novels/${id}`);
        const data = await res.json();
        setNovel(data);
        setIsPremium(data.premium);
        setIsLoading(false);
        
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
                action: "read"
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
    loadNovel();
  }, [id]);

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
    setIsAdminOrAuthor(["admin", "author"].includes(localStorage.getItem("role")));
  }, [token]);

  useEffect(() => {
    if (novel && purchases.length > 0) {
      setIsPurchased(purchases.includes(novel._id));
    }
  }, [novel, purchases]);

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
        } catch {
          setChapters([]);
        }
        setLoadingTxt(false);
      }
    }
    loadTxt();
  }, [novel]);

  if (isLoading) return <p className="novel-detail-loading">Loading novel...</p>;
  if (!novel) return <p className="novel-detail-notfound">Novel not found.</p>;

  const isPdf = novel.content?.toLowerCase().endsWith(".pdf");
  const isTxt = novel.content?.toLowerCase().endsWith(".txt");

  if (isPremium && !isPurchased && !isAdminOrAuthor) {
    return (
      <div className="novel-detail-container" style={{ textAlign: 'center', marginTop: '3rem' }}>
        <p>This is a premium novel. Please purchase to unlock the content.</p>
        <button className="novel-detail-submit-btn" onClick={() => navigate(`/novel/${novel._id}`)}>
          Go to Novel Page
        </button>
      </div>
    );
  }

  let textPages = [];
  if (!isPdf && !isTxt && novel.content) {
    for (let i = 0; i < novel.content.length; i += TEXT_PAGE_SIZE) {
      textPages.push(novel.content.slice(i, i + TEXT_PAGE_SIZE));
    }
  }
  const totalTextPages = textPages.length;
  const currentText = textPages[textPage - 1] || "";

  return (
    <div className="novel-detail-container">
      <button onClick={() => navigate(`/novel/${novel._id}`)} className="novel-read-button" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>← Back to Details</button>
      <h1 className="novel-detail-title" style={{ marginBottom: '0.5rem' }}>{novel.title}</h1>
      <p className="novel-detail-author" style={{ marginBottom: '1.5rem' }}><strong>Author:</strong> {novel.author}</p>
      <div className="novel-detail-content-container">
        <div className="novel-detail-content-header">
          <h2 className="novel-detail-content-title">📖 Content</h2>
          {isPdf && (
            <button
              onClick={() => {
                const iframe = iframeRef.current;
                if (iframe) {
                  if (iframe.requestFullscreen) iframe.requestFullscreen();
                  else if (iframe.webkitRequestFullscreen) iframe.webkitRequestFullscreen();
                  else if (iframe.msRequestFullscreen) iframe.msRequestFullscreen();
                }
              }}
              className="novel-detail-fullscreen-btn"
            >
              ⛶ Fullscreen
            </button>
          )}
        </div>
        {isPdf ? (
          <div className="novel-detail-pdf-container">
            <iframe
              ref={iframeRef}
              src={novel.content}
              title="Novel PDF"
              width="100%"
              height="100%"
              className="novel-detail-pdf-iframe"
            />
          </div>
        ) : isTxt ? (
          <div>
            {loadingTxt ? (
              <p>Loading chapters...</p>
            ) : (
              <>
                {chapters.length > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <button
                      onClick={() => {
                        setChapterPage((p) => {
                          const newPage = Math.max(1, p - 1);
                          setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
                          return newPage;
                        });
                      }}
                      disabled={chapterPage === 1}
                      className="novel-detail-recommend-pagebtn"
                    >
                      ← Prev
                    </button>
                    <span className="novel-detail-recommend-pagenum">{chapterPage} / {chapters.length}</span>
                    <button
                      onClick={() => {
                        setChapterPage((p) => {
                          const newPage = Math.min(chapters.length, p + 1);
                          setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
                          return newPage;
                        });
                      }}
                      disabled={chapterPage === chapters.length}
                      className="novel-detail-recommend-pagebtn"
                    >
                      Next →
                    </button>
                  </div>
                )}
                <pre className="novel-detail-text-content">{chapters[chapterPage - 1]}</pre>
                {chapters.length > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => {
                        setChapterPage((p) => {
                          const newPage = Math.max(1, p - 1);
                          setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
                          return newPage;
                        });
                      }}
                      disabled={chapterPage === 1}
                      className="novel-detail-recommend-pagebtn"
                    >
                      ← Prev
                    </button>
                    <span className="novel-detail-recommend-pagenum">{chapterPage} / {chapters.length}</span>
                    <button
                      onClick={() => {
                        setChapterPage((p) => {
                          const newPage = Math.min(chapters.length, p + 1);
                          setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
                          return newPage;
                        });
                      }}
                      disabled={chapterPage === chapters.length}
                      className="novel-detail-recommend-pagebtn"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div>
            <pre className="novel-detail-text-content">{currentText}</pre>
            {totalTextPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  onClick={() => setTextPage((p) => Math.max(1, p - 1))}
                  disabled={textPage === 1}
                  className="novel-detail-recommend-pagebtn"
                >
                  ← Prev
                </button>
                <span className="novel-detail-recommend-pagenum">{textPage} / {totalTextPages}</span>
                <button
                  onClick={() => setTextPage((p) => Math.min(totalTextPages, p + 1))}
                  disabled={textPage === totalTextPages}
                  className="novel-detail-recommend-pagebtn"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}