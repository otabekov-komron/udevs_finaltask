import React, { useState } from "react";
import { auth, db } from "../../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import "./index.css";
import { toast } from "react-toastify";

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState("login"); 
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [password, setPassword] = useState("");

  const avatars = [
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar.png?alt=media&token=42f09be0-faba-4e91-bd4b-973d646ba4ed",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(2).png?alt=media&token=586f0699-e58c-47f8-8ddd-cba68fe3845b",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(3).png?alt=media&token=78f4b2f3-8c67-463a-b78d-5cc815bbc40f",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(4).png?alt=media&token=727da6d9-aeff-43cb-8e76-9b2589738277",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(5).png?alt=media&token=09d5c9ab-407c-4a06-a757-3a464769dea5",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(6).png?alt=media&token=20fdc7e8-8af3-4286-86a2-b0dddf1bf794",
    "https://firebasestorage.googleapis.com/v0/b/udevsblogging.firebasestorage.app/o/avatars%2Favatar%20(7).png?alt=media&token=8056ed38-e823-428e-a4c7-cbb1fe129541",
  ];

  const resetForm = () => {
    setMode("login");
    setEmail("");
    setName("");
    setAvatar(null);
    setPassword("");
  };
  const handleRegister = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: name,
        photoURL: avatar,
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name,
        email,
        avatar,
        createdAt: new Date(),
      });

      toast.success("Регистрация прошла успешно!");
      resetForm();
      onClose?.();
    } catch (err) {
      toast.error(err.message);
    }
  };
  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Успешно вошел в систему!");
      resetForm();
      onClose?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div
      className="overlay"
      onClick={() => {
        resetForm();
        onClose?.();
      }}
    >
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        {mode === "login" && (
          <div className="login">
            <h2>Логин Udevs News</h2>
            <input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={handleLogin}>Login</button>
            <p onClick={() => setMode("register-step1")}>Создать учетную запись</p>
          </div>
        )}
        {mode === "register-step1" && (
          <div className="login">
            <h2>Регистрация - Шаг 1</h2>
            <input
              placeholder="Полное имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <h3>Выберите аватар</h3>
            <div className="avatar-grid">
              {avatars.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt="avatar"
                  className={`avatar ${avatar === url ? "selected" : ""}`}
                  onClick={() => setAvatar(url)}
                />
              ))}
            </div>

            <button
              onClick={() => {
                if (!avatar || !name || !email) {
                  toast.warning("Пожалуйста, заполните все поля и выберите аватар");
                  return;
                }
                setMode("register-step2");
              }}
            >
              Следующий
            </button>
            <p onClick={() => setMode("login")}>Вернуться к Логин</p>
          </div>
        )}
        {mode === "register-step2" && (
          <div className="login">
            <h2>Регистрация - Шаг 2</h2>
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={handleRegister}>Завершить регистрацию</button>
            <p onClick={() => setMode("register-step1")}>Назад</p>
          </div>
        )}
      </div>
    </div>
  );
}
