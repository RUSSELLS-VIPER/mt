import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="navbar">
      <Link className="brand" to={isAuthenticated ? "/doctors" : "/login"}>
        MediBook
      </Link>
      <nav className="navbar-nav">
        {isAuthenticated ? (
          <>
            <NavLink to="/doctors">Doctors</NavLink>
            <NavLink to="/my-appointments">My Appointments</NavLink>
            {isAdmin ? <NavLink to="/admin">Admin</NavLink> : null}
            <button type="button" onClick={logout} className="text-btn">
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
      {user ? <p className="user-chip">{user.name}</p> : null}
    </header>
  );
};

export default Navbar;
