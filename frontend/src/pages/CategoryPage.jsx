import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ThreadCard from '../components/ThreadCard';

export default function CategoryPage() {
    const { id } = useParams();
    const { user } = useAuth();

    const [category, setCategory] = useState(null);
    const [threads, setThreads] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([
            api.get(`/categories/${id}`),
            api.get(`/categories/${id}/threads`),
        ])
            .then(([categoryData, threadData]) => {
                setCategory(categoryData);
                setThreads(threadData);
            })
            .catch((err) => setError(err.message));
    }, [id]);

    if (error) {
        return <div className="page"><p className="error">{error}</p></div>;
    }

    if (!category) {
        return <div className="page"><p>Loading...</p></div>;
    }

    return (
        <div className="page">
            <p><Link to="/">← All categories</Link></p>

            <div className="page-header">
                <div>
                    <h1>{category.name}</h1>
                    <p className="muted">{category.description}</p>
                </div>
                {user && (
                    <Link to={`/categories/${id}/new`} className="button">New thread</Link>
                )}
            </div>

            {threads.length === 0 ? (
                <p className="muted">No threads yet. Be the first to post!</p>
            ) : (
                <div className="card-list">
                    {threads.map((thread) => (
                        <ThreadCard key={thread.id} thread={thread} />
                    ))}
                </div>
            )}
        </div>
    );
}