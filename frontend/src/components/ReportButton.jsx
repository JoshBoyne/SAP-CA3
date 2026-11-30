import { useState } from 'react';
import { api } from '../api/client';

export default function ReportButton({ postId }) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await api.post(`/posts/${postId}/report`, { reason });
            setMessage('Thanks, a moderator will review this post.');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (message) {
        return <p className="success small">{message}</p>;
    }

    if (!open) {
        return (
            <button type="button" className="link-button" onClick={() => setOpen(true)}>
                Report
            </button>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="report-form">
            {error && <p className="error small">{error}</p>}
            <input
                placeholder="Reason for reporting"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={255}
                required
            />
            <div className="report-actions">
                <button type="submit" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Submit report'}
                </button>
                <button type="button" className="link-button" onClick={() => setOpen(false)}>
                    Cancel
                </button>
            </div>
        </form>
    );
}