import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../../firebase";
import { Logo } from "../../../assets/images";
import "./index.css";
import AuthModal from "../../authModal";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <nav>
      <div className="navbar">
      <Link to="/" className="navbar-logo">
        <img src={Logo} alt="Logo" />
      </Link>
      <div className="navbar-right">
          <Link to="/">О компании</Link>
          <Link to="/">Документация</Link>
          <Link to="/">Условия и положения</Link>
        <div className="navbar-user">
          {user ? (
            <div
              className="profile-menu"
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
            >
              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="profile"
                className="avatar"
              />

              {open && (
                <div className="dropdown">
                  <span>{user.displayName || user.email}</span>
                  <Link to="/profile">Мой профиль</Link>
                  <Link to="/blog/create">Создать блог / историю</Link>
                  <button onClick={handleLogout}>Выйти</button>
                </div>
              )}
            </div>
          ) : (
            <button className="login-btn" onClick={() => setShowAuth(true)}>
             Логин 
            </button>
          )}
        </div>
      </div>

      {showAuth && !user && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
    </nav>
  );
};

export default Navbar;
