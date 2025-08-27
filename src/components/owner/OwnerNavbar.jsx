import { Link, useNavigate, useLocation } from "react-router-dom";
import { IoLogOutOutline, IoSparklesOutline } from "react-icons/io5";

function OwnerNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleReloadIfOwnerHome = (e) => {
    if (location.pathname === "/owner/employees") {
      e.preventDefault();
      window.location.reload();
    }
  };

  return (
    <nav className="nav-glass sticky top-0 z-50">
      <div className="max-w-full px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link
              to="/owner/employees"
              className="text-2xl font-bold gradient-text flex items-center gap-2"
              onClick={handleReloadIfOwnerHome}
            >
              <IoSparklesOutline className="text-purple-400 text-2xl" />
              Owner Panel
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors px-4 py-2 rounded-xl hover:bg-white/10"
            >
              <IoLogOutOutline />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default OwnerNavbar;