import React, { useEffect, useState } from "react";
import { getDocs, collection, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import "./profile.css";
import { Link } from "react-router-dom";

const MyProfilePage = ({ currentUserId }) => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "users")));
        if (!snapshot.empty) {
          const userData = snapshot.docs[0].data();
          setUser(userData);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };
    fetchUser();
  }, [currentUserId]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const snapshot = await getDocs(
          query(collection(db, "blogs"), orderBy("createdAt", "desc"))
        );
        const myBlogs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBlogs(myBlogs);
      } catch (err) {
        console.error("Error fetching blogs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, [currentUserId]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    return timestamp.toDate().toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-header">
          <div className="skeleton skeleton-avatar"></div>
          <div className="profile-info">
            <div className="skeleton skeleton-line short"></div>
            <div className="skeleton skeleton-line"></div>
          </div>
        </div>

        <div className="profile-blogs">
          <h3>ПУБЛИКАЦИИ</h3>
          <div className="profile-blogs-items">
            {[1, 2].map((i) => (
              <div key={i} className="profile-blogs-item">
                <div className="skeleton skeleton-img"></div>
                <div className="profile-blogs-item-info">
                  <div className="skeleton skeleton-line"></div>
                  <div className="skeleton skeleton-line short"></div>
                  <div className="skeleton skeleton-line"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <p className="empty">No user found</p>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <img className="profile-avatar" src={user.avatar} alt={user.name} />
        <div className="profile-info">
          <div className="infos">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>
      </div>

      <div className="profile-blogs">
        <h3>ПУБЛИКАЦИИ</h3>
        <div className="profile-blogs-items">
          {blogs.length === 0 && <p className="empty">No blogs yet.</p>}
          {blogs.map((blog) => (
            <div key={blog.id} className="profile-blogs-item">
              <img src={blog.image} alt={blog.title} />
              <div className="profile-blogs-item-info">
                <h4>{blog.title}</h4>
                <p className="profile-blogs-item-meta">
                  {formatDate(blog.createdAt)} | 👁 {blog.views || 0}
                </p>
                <p className="profile-blogs-item-desc">{blog.content}</p>
                <Link to={`/blog/detail/${blog.id}`}>Читать</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyProfilePage;
