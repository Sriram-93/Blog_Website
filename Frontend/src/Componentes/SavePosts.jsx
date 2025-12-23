import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "./Saveposts.css";

const SavedPosts = () => {
  useEffect(() => {
    fetch("http://localhost:8080/users/test")
      .then((res) => res.text())
      .then((data) => console.log(data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="saved-posts-container">
      <h2>Saved Posts</h2>

      <p>This page will display posts you have saved.</p>

      <Link to="/" className="back-link">
        ← Back to Home
      </Link>
    </div>
  );
};

export default SavedPosts;
