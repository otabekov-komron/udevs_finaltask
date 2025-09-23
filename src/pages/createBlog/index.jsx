import React, { useState, useEffect } from "react";
import { db, auth, storage } from "../../firebase";
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import "./index.css";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const CreateBlog = () => {
  const [activeTab, setActiveTab] = useState("blog");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState(""); // ReactQuill stores HTML
  const [type, setType] = useState("");
  const [types, setTypes] = useState([]);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTypes = async () => {
      const snapshot = await getDocs(collection(db, "blogTypes"));
      setTypes(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };
    fetchTypes();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    } else {
      toast.warning("Пожалуйста, выберите подходящий файл изображения");
    }
  };

  const uploadImage = async (file) => {
    const storageRef = ref(storage, `blogs/${Date.now()}-${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const handleSubmitBlog = async (e) => {
    e.preventDefault();
    if (!content || content.trim() === "") {
      toast.warning("Напишите что-нибудь в блог :)");
      return;
    }
    setLoading(true);

    try {
      let imageUrl = "";
      if (image) {
        imageUrl = await uploadImage(image);
      }

      await addDoc(collection(db, "blogs"), {
        title,
        content, // ✅ store HTML content from ReactQuill
        type,
        image: imageUrl,
        authorId: auth.currentUser?.uid,
        authorName: auth.currentUser?.displayName || "Anonymous",
        authorAvatar: auth.currentUser?.photoURL || "",
        createdAt: serverTimestamp(),
      });

      toast.success("Блог успешно создан!");
      setTitle("");
      setContent("");
      setType("");
      setImage("");
      setPreview("");
    } catch (err) {
      console.error("Ошибка при добавлении блога:", err);
      toast.error(err.message);
    }

    setLoading(false);
  };

  const handleSubmitStory = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.warning("Пожалуйста, выберите изображение для истории");
      return;
    }
    setLoading(true);

    try {
      const imageUrl = await uploadImage(image);

      await addDoc(collection(db, "stories"), {
        image: imageUrl,
        authorId: auth.currentUser?.uid,
        authorName: auth.currentUser?.displayName || "Anonymous",
        authorAvatar: auth.currentUser?.photoURL || "",
        createdAt: serverTimestamp(),
      });

      toast.success("История успешно загружена!");
      setImage("");
      setPreview("");
    } catch (err) {
      toast.error("Ошибка при добавлении истории:", err);
      toast.error(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="create-blog">
      <div className="tabs">
        <button
          className={activeTab === "blog" ? "active" : ""}
          onClick={() => setActiveTab("blog")}
        >
          Создать блог
        </button>
        <button
          className={activeTab === "story" ? "active" : ""}
          onClick={() => setActiveTab("story")}
        >
          Создать историю
        </button>
      </div>

      {activeTab === "blog" && (
        <form onSubmit={handleSubmitBlog} className="tab-content">
          <input
            type="text"
            placeholder="Название блога"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          {/* ✅ ReactQuill instead of textarea */}
          <ReactQuill
            theme="snow"
            value={content}
            onChange={setContent}
            placeholder="Напишите свой контент здесь..."
            style={{ height: "200px", marginBottom: "20px" }}
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="">Выберите категорию</option>
            {types.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <input type="file" accept="image/*" onChange={handleImageChange} />

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Preview" />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                }}
              >
                Удалять
              </button>
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Загружаю..." : "Опубликовать блог"}
          </button>
        </form>
      )}

      {activeTab === "story" && (
        <form onSubmit={handleSubmitStory} className="tab-content">
          <input type="file" accept="image/*" onChange={handleImageChange} required />

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Preview" />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                }}
              >
                Удалять
              </button>
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Загружаю..." : "Опубликовать историю"}
          </button>
        </form>
      )}
    </div>
  );
};

export default CreateBlog;
