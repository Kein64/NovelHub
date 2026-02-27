import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function Forum() {
  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [commentMap, setCommentMap] = useState({});
  const [replyMap, setReplyMap] = useState({});

  async function loadForumPosts() {
    try {
      const res = await fetch("/api/forum");
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      toast.error("Failed to load forum posts.");
    }
  }

  useEffect(() => {
    loadForumPosts();
  }, []);

  async function publishPost(e) {
    e.preventDefault();
    if (!token) return toast.warn("Login required to post.");
    try {
      const res = await fetch("/api/forum/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newPost)
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Post published!");
        setNewPost({ title: "", content: "" });
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to post.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  async function addComment(postId) {
    if (!token) return toast.warn("Login required to comment.");
    const content = commentMap[postId];
    if (!content || content.trim().length < 2) return;
    try {
      const res = await fetch(`/api/forum/${postId}/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content })
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Comment added!");
        setCommentMap((prev) => ({ ...prev, [postId]: "" }));
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to comment.");
      }
    } catch (err) {
      toast.error("Failed to comment.");
    }
  }

  async function addReply(postId, commentId) {
    if (!token) return toast.warn("Login required to reply.");
    const key = `${postId}_${commentId}`;
    const content = replyMap[key];
    if (!content || content.trim().length < 2) return;
    try {
      const res = await fetch(
        `/api/forum/${postId}/comments/${commentId}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ content })
        }
      );
      const result = await res.json();
      if (res.ok) {
        toast.success("Reply added!");
        setReplyMap((prev) => ({ ...prev, [key]: "" }));
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to reply.");
      }
    } catch (err) {
      toast.error("Failed to reply.");
    }
  }

  async function removeComment(postId, commentId) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      const res = await fetch(
        `/api/forum/${postId}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const result = await res.json();
      if (res.ok) {
        toast.success("Comment deleted");
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to delete comment.");
      }
    } catch (err) {
      toast.error("Delete comment error.");
    }
  }

  async function removeReply(postId, commentId, replyId) {
    if (!window.confirm("Delete this reply?")) return;
    try {
      const res = await fetch(
        `/api/forum/${postId}/comments/${commentId}/replies/${replyId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const result = await res.json();
      if (res.ok) {
        toast.success("Reply deleted");
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to delete reply.");
      }
    } catch (err) {
      toast.error("Delete reply error.");
    }
  }

  async function toggleLike(postId) {
    if (!token) return toast.warn("Login required to like.");
    try {
      const res = await fetch(`/api/forum/${postId}/like`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const result = await res.json();
      if (res.ok) {
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to toggle like.");
      }
    } catch (err) {
      toast.error("Failed to like.");
    }
  }

  async function removePost(postId) {
    if (!window.confirm("Delete this post?")) return;
    try {
      const res = await fetch(`/api/forum/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Post deleted");
        loadForumPosts();
      } else {
        toast.error(result.message || "Failed to delete post.");
      }
    } catch (err) {
      toast.error("Delete post error.");
    }
  }

  return (
    <div className="forum-container">
      <h1 className="forum-title">💬 Community Forum</h1>
      <form onSubmit={publishPost} className="forum-post-form">
        <h2 className="forum-post-form-title">Start a Discussion</h2>
        <input
          type="text"
          placeholder="Post Title"
          value={newPost.title}
          onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
          required
          className="forum-input"
        />
        <textarea
          placeholder="Write something..."
          value={newPost.content}
          onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
          required
          rows={4}
          className="forum-input"
        />
        <button type="submit" className="forum-post-btn">
          Post
        </button>
      </form>
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        posts.map((post) => (
          <div key={post._id} className="forum-post">
            <h3 className="forum-post-title">{post.title}</h3>
            <p className="forum-post-author">by {post.username}</p>
            <p className="forum-post-content">{post.content}</p>
            <div className="forum-post-actions">
              <button onClick={() => toggleLike(post._id)} className="forum-like-btn">
                👍 Like ({post.likes.length})
              </button>
              {role === "admin" && (
                <button onClick={() => removePost(post._id)} className="forum-delete-btn" style={{ marginLeft: '1rem', color: 'red' }}>
                  🗑️ Delete Post
                </button>
              )}
            </div>
            <div className="forum-comments-container">
              <h4 className="forum-comments-title">💬 Comments:</h4>
              {post.comments.map((c) => (
                <div key={c._id} className="forum-comment">
                  <p className="forum-comment-content">
                    <strong>{c.username}:</strong> {c.content}
                    {(c.username === username || role === "admin") && (
                      <button
                        onClick={() => removeComment(post._id, c._id)}
                        className="forum-delete-btn"
                      >
                        Delete
                      </button>
                    )}
                  </p>
                  <div className="forum-replies-container">
                    {c.replies.map((r) => (
                      <p key={r._id} className="forum-reply">
                        ↳ <strong>{r.username}</strong>: {r.content}
                        {(r.username === username || role === "admin") && (
                          <button
                            onClick={() => removeReply(post._id, c._id, r._id)}
                            className="forum-delete-btn"
                          >
                            Delete
                          </button>
                        )}
                      </p>
                    ))}
                    <input
                      placeholder="Reply..."
                      value={replyMap[`${post._id}_${c._id}`] || ""}
                      onChange={(e) =>
                        setReplyMap((prev) => ({
                          ...prev,
                          [`${post._id}_${c._id}`]: e.target.value
                        }))
                      }
                      className="forum-reply-input"
                    />
                    <button
                      onClick={() => addReply(post._id, c._id)}
                      className="forum-reply-btn"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
              <input
                placeholder="Add a comment..."
                value={commentMap[post._id] || ""}
                onChange={(e) =>
                  setCommentMap((prev) => ({ ...prev, [post._id]: e.target.value }))
                }
                className="forum-comment-input"
              />
              <button
                onClick={() => addComment(post._id)}
                className="forum-comment-btn"
              >
                Comment
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
