import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "../../firebase";
import "./blogDetail.css";

const BlogDetailPage = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const blogRef = doc(db, "blogs", id);
        const blogSnap = await getDoc(blogRef);

        if (blogSnap.exists()) {
          const data = blogSnap.data();
          setBlog(data);

          await updateDoc(blogRef, {
            views: increment(1),
          });
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="blog-detail-page">
        <div className="author-info">
          <div className="skeleton skeleton-avatar"></div>
          <div className="skeleton skeleton-line short"></div>
          <div className="skeleton skeleton-btn"></div>
        </div>
        <div className="blog-content">
          <div className="skeleton skeleton-img"></div>
          <div className="skeleton skeleton-line"></div>
          <div className="skeleton skeleton-line"></div>
          <div className="skeleton skeleton-line"></div>
        </div>
      </div>
    );
  }

  if (!blog) return <div className="empty">Blog not found</div>;

  return (
    <div className="blog-detail-page">
      <div className="author-info">
        <img src={blog.authorAvatar} alt={blog.authorName} className="avatar" />
        <h3>{blog.authorName}</h3>
        <Link to={`/user/${blog.authorId}`}>Просмотреть профиль</Link>
      </div>

      <div className="blog-content">
        <img src={blog.image} alt={blog.title} />
        <i>Фото: {blog.authorName}</i>
        <p className="meta">
          <span>{blog.createdAt?.toDate().toLocaleDateString()}</span> 
          <span>|</span> 
          <span>👁 {blog.views || 0}</span>
        </p>
        <h1>{blog.title}</h1>
        <p dangerouslySetInnerHTML={{ __html: blog.content }}  className="desc"></p>
      </div>
    </div>
  );
};

export default BlogDetailPage;
