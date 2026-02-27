import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function EditNovel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const loggedInUsername = localStorage.getItem("username");

  const [novel, setNovel] = useState(null);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [content, setContent] = useState("");
  const [cover, setCover] = useState("");
  const [premium, setPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState("");

  useEffect(() => {
    async function loadNovel() {
      try {
        const res = await fetch(`/api/novels/${id}`);
        const data = await res.json();
        if (!res.ok || !data || !data.author) {
          toast.error("Failed to fetch novel.");
          return navigate("/");
        }
        if (data.author !== loggedInUsername) {
          toast.error("You are not allowed to edit this novel.");
          return navigate("/");
        }
        setNovel(data);
        setTitle(data.title);
        setGenre(data.genre);
        setContent(data.content);
        setCover(data.cover || "");
        setPremium(data.premium || false);
        setDescription(data.description || "");
      } catch (err) {
        toast.error("Error loading novel.");
        navigate("/");
      } finally {
        setLoading(false);
      }
    }
    if (!token || !loggedInUsername) {
      toast.error("Unauthorized");
      return navigate("/");
    }
    loadNovel();
  }, [id, token, loggedInUsername, navigate]);

  async function updateNovel(e) {
    e.preventDefault();
    try {
      const res = await fetch(`/api/novels/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, genre, content, cover, premium, description })
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Novel updated!");
        navigate("/author-dashboard");
      } else {
        toast.error(result.error || "Failed to update novel.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  if (loading) return <p className="p-4">Loading novel...</p>;
  if (!novel) return <p className="p-4 text-red-500">Novel not found or access denied.</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">✏️ Edit Novel</h1>
      <form onSubmit={updateNovel} className="bg-gray-100 p-4 rounded shadow">
        <input
          className="w-full p-2 mb-2 border rounded"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="w-full p-2 mb-2 border rounded"
          placeholder="Genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        />
        <input
          className="w-full p-2 mb-2 border rounded"
          placeholder="Cover URL (optional)"
          value={cover}
          onChange={(e) => setCover(e.target.value)}
        />
        <textarea
          className="w-full p-2 mb-2 border rounded"
          placeholder="Description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <textarea
          className="w-full p-2 mb-2 border rounded"
          placeholder="Content"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <label className="block mb-2">
          <input
            type="checkbox"
            checked={premium}
            onChange={(e) => setPremium(e.target.checked)}
            className="mr-2"
          />
          Premium Novel
        </label>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          Save Changes
        </button>
      </form>
    </div>
  );
}
