import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const q = query.trim();
        if (!q) return;
        navigate(`/search?q=${encodeURIComponent(q)}`);
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">GameHub Forum</Link>

            <form className="nav-search" onSubmit={handleSearch}>
                <input
                    placeholder="Search threads..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </form>

            <div className="nav-links">
                <Link to="/">Home</Link>

                {user ? (
                    <>
                        {user.role === 'MODERATOR' && <Link to="/mod">Moderator</Link>}
                        <Link to={`/users/${user.username}`}>My profile</Link>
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