import { useAuth } from "./AuthContext";
import AuthModal from "./components/authModal";
import { useState } from "react";

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loader-container ">
        <div className="spinner"></div>
        <p className="loading-text">Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthModal/>;
  }

  return children;
}
