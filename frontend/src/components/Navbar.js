import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const location = useLocation();

  if (location.pathname === "/home") {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="nav-left">
        <h2>🛒 Urban Shop</h2>
      </div>

      <div className="nav-right">
        <Link to="/home">Home</Link>
        <Link to="/payment">Payment</Link>
      </div>
    </nav>
  );
}

export default Navbar;