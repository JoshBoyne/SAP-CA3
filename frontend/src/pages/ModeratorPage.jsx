import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

export default function ModeratorPage() {
    const { user } = useAuth();

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadReports = () => {
        setLoading(true);
        api.get('/mod/reports')
            .then(setReports)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadReports();
    }, []);

    const runAction = async (reportId, action, successText) => {
        setError('');
        setMessage('');
        try {
            await api.post(`/mod/reports/${reportId}/${action}`);
            setMessage(successText);
            loadReports();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page">
            <h1>Moderator panel</h1>
            <p className="muted">Open reports, newest first.</p>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}
            {loading && <p>Loading...</p>}

            {!loading && reports.length === 0 && (
                <p className="muted">No open reports. Nice and quiet.</p>
            )}

            <div className="card-list">
                {reports.map((report) => {
                    const ownReport = report.reporterUsername === user.username;

                    return (
                        <div key={report.id} className="post report-card">
                            <p className="muted">
                                Reported by <strong>{report.reporterUsername}</strong> · {formatDate(report.createdAt)}
                            </p>
                            <p><strong>Reason:</strong> {report.reason}</p>

                            <div className="reported-post">
                                <p className="muted">
                                    Post by{' '}
                                    <Link to={`/users/${report.postAuthorUsername}`}>{report.postAuthorUsername}</Link>
                                    {' in '}
                                    <Link to={`/threads/${report.threadId}`}>{report.threadTitle}</Link>
                                </p>
                                <p className="post-body">{report.postBody}</p>
                            </div>

                            {ownReport ? (
                                <p className="muted small">
                                    You submitted this report, so another moderator must handle it.
                                </p>
                            ) : (
                                <div className="actions">
                                    <button
                                        className="button-danger"
                                        onClick={() => runAction(report.id, 'delete-post', 'Post deleted.')}
                                    >
                                        Delete post
                                    </button>
                                    <button
                                        className="button-danger"
                                        onClick={() => runAction(report.id, 'ban-author', `${report.postAuthorUsername} has been banned.`)}
                                    >
                                        Ban author
                                    </button>
                                    <button
                                        className="button-secondary"
                                        onClick={() => runAction(report.id, 'dismiss', 'Report dismissed.')}
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}