import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';

export default function NewThreadPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const created = await api.post('/threads', {
                categoryId: Number(id),
                title,
                body,
            });
            navigate(`/threads/${created.id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page form-page wide">
            <p><Link to={`/categories/${id}`}>← Back</Link></p>
            <h1>New thread</h1>

            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <label>
                    Title
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={150}
                        required
                    />
                </label>

                <label>
                    Body
                    <textarea
                        rows={8}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        required
                    />
                </label>

                <button type="submit" disabled={submitting}>
                    {submitting ? 'Posting...' : 'Post thread'}
                </button>
            </form>
        </div>
    );
}