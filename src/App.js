import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import Dashboard from "./pages/dashboard";
import Navbar from "./components/layout/navbar";
import Profile from "./pages/profile";
import CreateBlog from "./pages/createBlog";
import PrivateRoute from "./PrivateRoute";
import Footer from "./components/layout/footer";
import BlogDetailPage from "./pages/blog";
import ProfilePage from "./pages/user";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
export default function App() {
  return (
    <AuthProvider>
      <ToastContainer position="top-right" autoClose={3000} />
      <BrowserRouter>
        <Navbar />
        <div className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/blog/detail/:id" element={<BlogDetailPage />} />
          <Route path="/user/:id" element={<ProfilePage />} />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/blog/create"
            element={
              <PrivateRoute>
                <CreateBlog />
              </PrivateRoute>
            }
          />
        </Routes>
        </div>
        <Footer/>
      </BrowserRouter>
    </AuthProvider>
  );
}
