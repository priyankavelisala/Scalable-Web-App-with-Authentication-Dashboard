import { Link } from "react-router-dom";

const Navbar = () => {
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <nav className="bg-blue-500 text-white p-4 rounded flex justify-between">
      <h1 className="font-bold text-lg">My Web App</h1>
      <div className="space-x-4">
        {token ? (
          <>
            <Link to="/dashboard" className="hover:underline cursor-pointer">Dashboard</Link>
            <Link to="/profile" className="hover:underline cursor-pointer">Profile</Link>
            <button onClick={handleLogout} className="hover:underline cursor-pointer">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline cursor-pointer">Login</Link>
            <Link to="/register" className="hover:underline cursor-pointer">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
