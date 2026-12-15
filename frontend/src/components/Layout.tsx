import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <NavLink to="/dashboard" className="text-xl font-bold text-blue-600">
                PlaceIQ
              </NavLink>
              <nav className="hidden md:flex items-center gap-6">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-900"
                    }`
                  }
                >
                  Dashboard
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/import/students"
                    className={({ isActive }) =>
                      `text-sm font-medium transition-colors ${
                        isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-900"
                      }`
                    }
                  >
                    Student Import
                  </NavLink>
                )}
              </nav>
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <div className="hidden sm:flex items-center gap-3 text-sm">
                  <span className="text-gray-700">{user.full_name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      user.role === "super_admin"
                        ? "bg-purple-100 text-purple-800"
                        : user.role === "admin"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {user.role}
                  </span>
                  {user.must_change_password && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Change Password Required
                    </span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2">
                {user && (
                  <NavLink
                    to="/change-password"
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Change Password
                  </NavLink>
                )}
                {user && (
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Logout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}