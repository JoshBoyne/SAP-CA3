import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/categories')
            .then(setCategories)
            .catch((err) => setError(err.message));
    }, []);

    return (
        <div className="page">
            <h1>Categories</h1>
            {user ? (
                <p className="muted">Logged in as {user.username}</p>
            ) : (
                <p className="muted">Log in or register to start posting.</p>
            )}

            {error && <p className="error">{error}</p>}

            <div className="card-list">
                {categories.map((category) => (
                    <Link key={category.id} to={`/categories/${category.id}`} className="card">
                        <h3>{category.name}</h3>
                        <p className="muted">{category.description}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}