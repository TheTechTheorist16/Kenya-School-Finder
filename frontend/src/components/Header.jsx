 import { Link } from "react-router-dom";
 import "./Header.css";
function Header() {
   
    return (

        <header className="header">

            <div className="logo">

                <h1>🎓 Kenya School Finder</h1>

                <p>Helping Kenyan students find the right senior school.</p>

            </div>

            <nav>
<Link to="/">Home</Link>
    <Link to="/">Schools</Link>
    <Link to="/about">About</Link>
    <Link to="/contact">Contact</Link>
    <Link to="/compare">
    Compare
</Link>
                
            </nav>

        </header>

    );
}

export default Header;
