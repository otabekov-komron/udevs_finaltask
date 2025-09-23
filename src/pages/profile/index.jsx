import React, { useEffect, useState } from "react";
import { getDocs, collection } from "firebase/firestore";
import { db, auth } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { Link } from "react-router-dom";
import "./profile.css";

const MyProfilePage = () => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        try {
          // Get all blogs
          const snapshot = await getDocs(collection(db, "blogs"));
          // Filter by current user's UID on client side
          const myBlogs = snapshot.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((blog) => blog.authorId === currentUser.uid)
            .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds); // Sort by createdAt desc

          setBlogs(myBlogs);
        } catch (err) {
          console.error("Error fetching blogs:", err);
        }
      } else {
        setUser(null);
        setBlogs([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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

  if (!user) return <p className="empty">Пользователь не найден</p>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <img
          className="profile-avatar"
          src={user.photoURL || "/default-avatar.png"}
          alt={user.displayName || user.email}
        />
        <div className="profile-info">
          <div className="infos">
            <h2>{user.displayName || "Без имени"}</h2>
            <p>{user.email}</p>
          </div>
        </div>
      </div>

      <div className="profile-blogs">
        <h3>ПУБЛИКАЦИИ</h3>
        <div className="profile-blogs-items">
          {blogs.length === 0 && <p className="empty">Нет блогов.</p>}
          {blogs.map((blog) => (
            <div key={blog.id} className="profile-blogs-item">
              {blog.image && <img src={blog.image} alt={blog.title} />}
              <div className="profile-blogs-item-info">
                <h4>{blog.title}</h4>
                <p className="profile-blogs-item-meta">
                  {formatDate(blog.createdAt)} | 👁 {blog.views || 0}
                </p>
                <p
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                  className="profile-blogs-item-desc"
                ></p>
                <Link className="link" to={`/blog/detail/${blog.id}`}>Читать</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyProfilePage;
