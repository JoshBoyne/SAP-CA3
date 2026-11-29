import {Link, useNavigate} from "react-router-dom";
import {useAuth} from '../context/AuthContext'

export default function Navbar(){
    const {user, logout} = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () =>{
        await logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">PlayerBase</Link>

            <div className="nav-links">
                <Link to="/">Home</Link>

                {user ? (
                    <>
                        {user.role === 'MODERATOR' && <Link to="/mod">Moderator</Link>}
                        <span className="nav-user">Hi, {user.username}</span>
                        <button onClick={handleLogout}>Log out</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Log in</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}