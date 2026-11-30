import { useState } from 'react';
import { api } from '../api/client';

export default function ReplyForm({ threadId, onReplyAdded }) {
    const [body, setBody] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const newPost = await api.post(`/threads/${threadId}/posts`, { body });
            onReplyAdded(newPost);
            setBody('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="reply-form">
            {error && <p className="error">{error}</p>}
            <label>
                Your reply
                <textarea
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                />
            </label>
            <button type="submit" disabled={submitting}>
                {submitting ? 'Posting...' : 'Post reply'}
            </button>
        </form>
    );
}