import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);

  const [savedBlogs, setSavedBlogs] = useState([]);

  const navigate = useNavigate();

  /* ================= AUTH ================= */
  const checkAuthStatus = () => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    const user = localStorage.getItem("user");

    if (loggedIn === "true" && user) {
      const u = JSON.parse(user);
      setIsLoggedIn(true);
      setUserName(u.name || "User");
      setUserId(u._id || u.id);
    } else {
      setIsLoggedIn(false);
      setUserId(null);
    }
  };

  /* ================= FETCH BLOGS ================= */
  const fetchBlogs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/blog/all");
      const data = await res.json();

      if (res.ok) {
        setBlogs(
          data.blogs.map((b) => ({
            ...b,
            likes: Array.isArray(b.likes)
              ? b.likes.map((id) => id.toString())
              : [],
            comments: Array.isArray(b.comments) ? b.comments : [],
          }))
        );
      }
    } catch (err) {
      console.error("Fetch blogs failed:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FETCH SAVED BLOGS ================= */
  const fetchSavedBlogs = async () => {
    if (!isLoggedIn) return;

    try {
      const res = await fetch("http://localhost:5000/api/users/saved", {
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setSavedBlogs(data.savedBlogs.map((b) => b._id.toString()));
      }
    } catch (err) {
      console.error("Fetch saved blogs failed:", err);
    }
  };

  /* ================= INITIAL LOAD ================= */
  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    fetchBlogs();
    fetchSavedBlogs();
  }, [isLoggedIn]);

  /* ================= LOGOUT ================= */
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/users/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore error
    }

    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    navigate("/login");
  };

  /* ================= LIKE / UNLIKE ================= */
  const handleLike = async (blogId) => {
    if (!isLoggedIn) {
      alert("Please login to like posts");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/blog/like/${blogId}`, {
        method: "PATCH",
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setBlogs((prev) =>
          prev.map((blog) =>
            blog._id === blogId ? { ...blog, likes: data.likes } : blog
          )
        );
      }
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  /* ================= SAVE / UNSAVE ================= */
  const handleSave = async (blogId) => {
    if (!isLoggedIn) {
      alert("Login required");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/blog/save/${blogId}`, {
        method: "PATCH",
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setSavedBlogs(data.savedBlogs.map((id) => id.toString()));
      }
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  /* ================= UI ================= */
  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo">
            DevBlog 2025
          </Link>

          {/* NEW NAV LINKS */}
          <div className="navbar-links">
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            {isLoggedIn && <Link to="/dashboard">Dashboard</Link>}
          </div>

          <div className="navbar-actions">
            {isLoggedIn ? (
              <>
                <span className="user-greeting">Hey, {userName}!</span>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-login">
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="home-container">
        <header className="hero">
          <h1>Welcome to DevBlog 2025</h1>
          <p>Explore the latest insights from our community</p>

          <div className="hero-btns">
            <Link to="/addblog" className="btn-primary">
              Write a Story
            </Link>
            {!isLoggedIn && (
              <Link to="/register" className="btn-primary">
                Join Community
              </Link>
            )}
          </div>
        </header>

        <main className="blog-feed">
          <h2>Latest Articles</h2>

          {loading ? (
            <div className="loader">Loading blogs...</div>
          ) : (
            <div className="blog-grid">
              {blogs.map((blog) => {
                const liked = blog.likes.includes(userId);
                const saved = savedBlogs.includes(blog._id);

                return (
                  <div key={blog._id} className="blog-card">
                    <div className="card-content">
                      <span className="author-tag">
                        By {blog.authorId?.name || "Anonymous"}
                      </span>

                      <h3>{blog.title?.substring(0, 60)}...</h3>
                      <p>{blog.description?.substring(0, 150)}...</p>

                      <div className="card-footer">
                        <button
                          className={`like-btn ${liked ? "liked" : ""}`}
                          onClick={() => handleLike(blog._id)}
                        >
                          {liked ? "❤️" : "🤍"} {blog.likes.length}
                        </button>

                        <button
                          className="comment-btn"
                          onClick={() => navigate(`/blog/${blog._id}`)}
                        >
                          💬 {blog.comments.length}
                        </button>

                        <button
                          className="save-btn"
                          onClick={() => handleSave(blog._id)}
                        >
                          {saved ? "🔖 Saved" : "📑 Save"}
                        </button>
                      </div>

                      <button
                        onClick={() => navigate(`/blog/${blog._id}`)}
                        className="read-more"
                      >
                        View Full Post
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default Home;
