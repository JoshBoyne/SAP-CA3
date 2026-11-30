import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';

export default function ThreadCard({ thread }) {
    return (
        <Link to={`/threads/${thread.id}`} className="card">
            <h3>{thread.title}</h3>
            <p className="muted">
                by {thread.authorUsername} · {formatDate(thread.createdAt)}
            </p>
        </Link>
    );
}