import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NovelDetail from "./pages/NovelDetail";
import MyPurchases from "./pages/MyPurchases";
import AuthorDashboard from "./pages/AuthorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import EditNovel from "./pages/EditNovel";
import Forum from "./pages/Forum";
import Library from "./pages/Library";
import About from "./pages/About";
import Navbar from "./components/Navbar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ReadNovel from "./pages/ReadNovel";

function App() {
  return (
    <>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/novel/:id" element={<NovelDetail />} />
          <Route path="/author-dashboard" element={<AuthorDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/my-purchases" element={<MyPurchases />} />
          <Route path="/edit-novel/:id" element={<EditNovel />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/about" element={<About />} />
          <Route path="/read/:id" element={<ReadNovel />} />
        </Routes>
      </Router>
      <ToastContainer position="top-center" autoClose={3000} />
    </>
  );
}

export default App;
