import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function AuthorDashboard() {
  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [coverFilename, setCoverFilename] = useState("");
  const [content, setContent] = useState("");
  const [premium, setPremium] = useState(false);
  const [myNovels, setMyNovels] = useState([]);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!token || role !== "author") {
      toast.error("Access denied. Authors only.");
      navigate("/");
    }
  }, [token, role, navigate]);

  async function loadMyNovels() {
    try {
      const res = await fetch("/api/novels");
      const all = await res.json();
      const authored = all.data?.filter((n) => n.author === username);
      setMyNovels(authored || []);
    } catch (err) {
      toast.error("Failed to fetch novels.");
    }
  }

  useEffect(() => {
    loadMyNovels();
  }, []);

  async function publishNovel(e) {
    e.preventDefault();
    if (!title || !genre || !content) {
      toast.warning("Please fill all required fields.");
      return;
    }
    let finalCover = coverFilename ? `/covers/${coverFilename.replace(/^\/+/g, "")}` : "";
    let finalContent = content;
    if (content.endsWith(".pdf")) {
      if (content.startsWith("/books/")) {
        finalContent = content;
      } else if (content.startsWith("books/")) {
        finalContent = `/${content}`;
      } else {
        finalContent = `/books/${content.replace(/^\/+/g, "")}`;
      }
    }
    try {
      const res = await fetch("/api/novels/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          genre,
          cover: finalCover,
          content: finalContent,
          author: username,
          premium,
          description,
        }),
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Novel published!");
        setTitle("");
        setGenre("");
        setCoverFilename("");
        setContent("");
        setPremium(false);
        setDescription("");
        loadMyNovels();
      } else {
        toast.error(result.error || "Failed to publish.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  async function removeNovel(id) {
    if (!window.confirm("Delete this novel?")) return;
    try {
      const res = await fetch(`/api/novels/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Deleted successfully.");
        loadMyNovels();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 flex flex-col gap-8">
      <h1 className="text-2xl font-bold mb-2">📝 Author Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card flex flex-col gap-4">
          <h2 className="text-xl font-semibold mb-2">📖 Publish New Novel</h2>
          <form onSubmit={publishNovel} className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Genre (comma-separated)"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Cover filename (e.g. harry.jpg)"
              value={coverFilename}
              onChange={(e) => setCoverFilename(e.target.value)}
            />
            <input
              type="text"
              placeholder="Content (text or PDF filename like harry.pdf)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              style={{ resize: 'vertical' }}
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={premium}
                onChange={() => setPremium((prev) => !prev)}
              />
              Premium Novel
            </label>
            <button type="submit">Publish Novel</button>
          </form>
        </div>
        <div className="card flex flex-col gap-4">
          <h2 className="text-xl font-semibold mb-2">📚 My Novels</h2>
          {myNovels.length > 0 ? (
            <div className="flex flex-col gap-4">
              {myNovels.map((n) => (
                <div key={n._id} className="flex gap-4 items-center bg-white border p-4 rounded shadow">
                  <div style={{ width: 90, height: 135, flexShrink: 0, borderRadius: '0.5rem', overflow: 'hidden', background: '#eaf6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={n.cover || "/covers/default.jpg"}
                      alt={n.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div className="flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="text-lg font-semibold" style={{ color: "#111" }}>{n.title}</h3>
                      <p className="text-sm text-gray-500">Genre: {n.genre}</p>
                      {n.premium && (
                        <p className="text-xs font-semibold" style={{ color: "#d7263d" }}>🔒 Premium</p>
                      )}
                    </div>
                    <div className="flex gap-4 mt-2">
                      <Link to={`/edit-novel/${n._id}`} className="text-blue-600 hover:underline">
                        ✏️ Edit
                      </Link>
                      <button
                        style={{ color: "#d7263d", background: "none", fontWeight: 600 }}
                        onClick={() => removeNovel(n._id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No novels published yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
