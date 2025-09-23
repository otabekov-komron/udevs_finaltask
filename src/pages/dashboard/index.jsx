import React, { useEffect, useState } from "react";
import { getDocs, collection, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";
import "./index.css";
import { ChevronLeft, ChevronRight, SidebarCloseIcon, X } from 'lucide-react';
const Dashboard = () => {
  const [types, setTypes] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [totalPages, setTotalPages] = useState(1);

  const [stories, setStories] = useState([]);
  const [groupedStories, setGroupedStories] = useState([]);
  const [activeAuthorIndex, setActiveAuthorIndex] = useState(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [loadingStories, setLoadingStories] = useState(true);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const groupStoriesByAuthor = (stories) => {
    const grouped = {};
    stories.forEach((story) => {
      const author = story.authorId;
      if (!grouped[author]) {
        grouped[author] = {
          authorId: story.authorId,
          authorName: story.authorName,
          authorAvatar: story.authorAvatar,
          stories: [],
        };
      }
      grouped[author].stories.push(story);
    });
    return Object.values(grouped);
  };
  useEffect(() => {
    const fetchTypes = async () => {
      setLoadingTypes(true);
      const snapshot = await getDocs(collection(db, "blogTypes"));
      const typeDocs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTypes(typeDocs);
      setSelectedTypes(typeDocs.map((t) => t.name));
      setLoadingTypes(false);
    };
    fetchTypes();
  }, []);

  const toggleFilter = (name) => {
    setSelectedTypes((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
    setPage(1);
  };
  const fetchBlogs = async (pageNumber) => {
    setLoadingBlogs(true);
    const snapshot = await getDocs(
      query(collection(db, "blogs"), orderBy("createdAt", "desc"))
    );
    let allBlogs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    allBlogs = allBlogs.filter((blog) => selectedTypes.includes(blog.type));

    const startIndex = (pageNumber - 1) * pageSize;
    const pagedBlogs = allBlogs.slice(startIndex, startIndex + pageSize);

    setTotalPages(Math.ceil(allBlogs.length / pageSize));
    setBlogs(pagedBlogs);
    setPage(pageNumber);
    setLoadingBlogs(false);
  };

  useEffect(() => {
    fetchBlogs(1);
  }, [selectedTypes]);
  useEffect(() => {
    const fetchStories = async () => {
      setLoadingStories(true);
      const snapshot = await getDocs(
        query(collection(db, "stories"), orderBy("createdAt", "desc"))
      );
      const allStories = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setStories(allStories);
      setGroupedStories(groupStoriesByAuthor(allStories));
      setLoadingStories(false);
    };
    fetchStories();
  }, []);

  const openStoryGroup = (authorIndex) => {
    setActiveAuthorIndex(authorIndex);
    setActiveStoryIndex(0);
  };

  const closeStory = () => {
    setActiveAuthorIndex(null);
    setActiveStoryIndex(0);
  };

  const nextStory = () => {
    if (activeAuthorIndex === null) return;
    const authorStories = groupedStories[activeAuthorIndex].stories;
    if (activeStoryIndex < authorStories.length - 1) {
      setActiveStoryIndex(activeStoryIndex + 1);
    } else if (activeAuthorIndex < groupedStories.length - 1) {
      setActiveAuthorIndex(activeAuthorIndex + 1);
      setActiveStoryIndex(0);
    }
  };

  const prevStory = () => {
    if (activeAuthorIndex === null) return;
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(activeStoryIndex - 1);
    } else if (activeAuthorIndex > 0) {
      const prevStories = groupedStories[activeAuthorIndex - 1].stories;
      setActiveAuthorIndex(activeAuthorIndex - 1);
      setActiveStoryIndex(prevStories.length - 1);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    return date.toLocaleDateString();
  };

  return (
    <div className="dashboard">
      <div className="filters">
        {loadingTypes
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-filter" />
            ))
          : types.map((type) => (
              <button
                key={type.id}
                className={selectedTypes.includes(type.name) ? "active" : ""}
                onClick={() => toggleFilter(type.name)}
              >
                {type.name}
              </button>
            ))}
      </div>
      <h1>История последних новостей</h1>
      <div className="stories">
        {loadingStories
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="story skeleton-story" />
            ))
          : groupedStories.map((author, index) => (
              <div
                key={author.authorId}
                className="story"
                onClick={() => openStoryGroup(index)}
              >
                <img src={author.authorAvatar} alt={author.authorName} />
                {author.stories.length > 1 && (
                  <span className="story-count">{author.stories.length}</span>
                )}
              </div>
            ))}
      </div>
      {/* <h1>Блоги последними новостями</h1> */}
      
      <div className="blogs-grid">
        {loadingBlogs
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="blog-card skeleton-blog" />
            ))
          : blogs.length > 0 ? blogs.map((blog) => (
              <Link
                to={`/blog/detail/${blog.id}`}
                key={blog.id}
                className="blog-card"
              >
                <img src={blog.image} alt={blog.title} />
                <div className="blog-info">
                  <p className="meta">
                    {formatDate(blog.createdAt)} · 👁 {blog.views || 0}
                  </p>
                  <h3 title={blog.title}>{blog.title}</h3>
                </div>
              </Link>
            )) : (<p className="empty">Нет блогов.</p>)}
      </div>
      {!loadingBlogs && (
        <div className="pagination">
          <button onClick={() => fetchBlogs(page - 1)} disabled={page === 1}>
           <ChevronLeft/>
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              cla
              onClick={() => fetchBlogs(i + 1)}
              className={page === i + 1 ? "active page-num" : "page-num"}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => fetchBlogs(page + 1)}
            disabled={page === totalPages}
          >
            <ChevronRight />          </button>
        </div>
      )}
      {activeAuthorIndex !== null && (
        <div className="story-modal">
          <button className="close" onClick={closeStory}>
            <X />
          </button>
          <button className="prev" onClick={prevStory}>
            <ChevronLeft/>
          </button>
          <img
            src={
              groupedStories[activeAuthorIndex].stories[activeStoryIndex].image
            }
            alt={groupedStories[activeAuthorIndex].authorName}
          />
          <button className="next" onClick={nextStory}>
            <ChevronRight/>
          </button>
          <p className="story-author">
            {groupedStories[activeAuthorIndex].authorName} · История{" "}
            {activeStoryIndex + 1} /{" "}
            {groupedStories[activeAuthorIndex].stories.length}{" "}
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
