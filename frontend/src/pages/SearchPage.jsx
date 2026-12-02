import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ThreadCard from '../components/ThreadCard';

export default function SearchPage() {
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') || '';

    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!q.trim()) {
            setData(null);
            return;
        }

        setLoading(true);
        setError('');

        api.get(`/search?q=${encodeURIComponent(q)}`)
            .then(setData)
            .catch((err) => {
                setError(err.message);
                setData(null);
            })
            .finally(() => setLoading(false));
    }, [q]);

    return (
        <div className="page">
            <h1>Search</h1>

            {!q && <p className="muted">Enter a search term in the bar above.</p>}
            {error && <p className="error">{error}</p>}
            {loading && <p>Searching...</p>}

            {data && (
                <>
                    <p>
                        Results for{' '}
                        <strong dangerouslySetInnerHTML={{ __html: data.query }} />{' '}
                        ({data.results.length})
                    </p>

                    {data.results.length === 0 ? (
                        <p className="muted">No threads matched your search.</p>
                    ) : (
                        <div className="card-list">
                            {data.results.map((thread) => (
                                <ThreadCard key={thread.id} thread={thread} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}