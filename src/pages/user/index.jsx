import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDocs, collection } from "firebase/firestore";
import { db } from "../../firebase";
import "./profile.css";

const ProfilePage = () => {
  const { id } = useParams();
  const [blogs, setBlogs] = useState([]);
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const snapshot = await getDocs(collection(db, "blogs"));
        const allBlogs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const userBlogs = allBlogs.filter((b) => b.authorId === id);
        setBlogs(userBlogs);

        if (userBlogs.length > 0) {
          setAuthor({
            name: userBlogs[0].authorName,
            avatar: userBlogs[0].authorAvatar,
            email: userBlogs[0].authorEmail || "",
          });
        }
      } catch (err) {
        console.error("Error fetching blogs:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBlogs();
  }, [id]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    return timestamp.toDate().toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="skeleton skeleton-header"></div>
        <div className="skeleton skeleton-blog"></div>
        <div className="skeleton skeleton-blog"></div>
      </div>
    );
  }

  if (!author) {
    return (
      <div className="profile-page empty-state">
        <img
          src="https://cdn-icons-png.flaticon.com/512/4076/4076507.png"
          alt="Empty"
        />
        <h2>User not found</h2>
        <p>This user has no profile yet.</p>
      </div>
    );
  }

  return (
    <div className="user-profile-page">
      <h1>Информация о пользователе</h1>

      <div className="user-profile-header">
        <img className="user-profile-avatar" src={author.avatar} alt={author.name} />
        <div className="user-profile-info">
          <h2>{author.name}</h2>
          <div className="table">
            <div>
              <p>Карьера</p>
              <span>Писатель</span>
            </div>
            <div>
              <p>Дата рождения</p>
              <span>2 ноября, 1974 ( 46 лет)</span>
            </div>
            <div>
              <p>Место рождения</p>
              <span>Черняховск, СССР (Россия)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="user-profile-blogs">
        <h3>ПУБЛИКАЦИИ</h3>
        {blogs.length === 0 ? (
          <div className="empty-state">
            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076507.png"
              alt="No blogs"
            />
            <h2>No blogs yet</h2>
            <p>This user hasn’t published any blogs yet.</p>
          </div>
        ) : (
          <div className="user-profile-blogs-items">
            {blogs.map((blog) => (
              <div key={blog.id} className="user-profile-blogs-item">
                <img src={blog.image} alt={blog.title} />
                <div className="user-profile-blogs-item-info">
                  <h4>{blog.title}</h4>
                  <p className="user-profile-blogs-item-meta">
                    {formatDate(blog.createdAt)} | 👁 {blog.views || 0}
                  </p>
                  <p
                    className="user-profile-blogs-item-desc"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                  ></p>
                  <Link className="link" to={`/blog/detail/${blog.id}`}>Читать</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
