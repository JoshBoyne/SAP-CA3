import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PostItem from '../components/PostItem';
import ReplyForm from '../components/ReplyForm';
import { formatDate } from '../utils/formatDate';

export default function ThreadPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [thread, setThread] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/threads/${id}`)
            .then(setThread)
            .catch((err) => setError(err.message));
    }, [id]);

    useEffect(() => {
        if (!thread || !location.hash) return;

        const rawHash = decodeURIComponent(location.hash.slice(1));

        const banner = document.getElementById('jump-banner');
        if (banner) {
            banner.innerHTML = 'Jumping to ' + rawHash;
        }

        document.querySelectorAll('.post.highlight').forEach((el) => el.classList.remove('highlight'));

        const target = document.getElementById(rawHash);
        if (target) {
            target.classList.add('highlight');
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [thread, location.hash]);

    const handleReplyAdded = (newPost) => {
        setThread((prev) => ({ ...prev, posts: [...prev.posts, newPost] }));
    };

    const handleDeleteThread = async () => {
        if (!window.confirm('Delete this thread and all of its replies?')) return;
        try {
            await api.del(`/mod/threads/${thread.id}`);
            navigate(`/categories/${thread.categoryId}`);
        } catch (err) {
            setError(err.message);
        }
    };

    if (error) {
        return <div className="page"><p className="error">{error}</p></div>;
    }

    if (!thread) {
        return <div className="page"><p>Loading...</p></div>;
    }

    const isModerator = user?.role === 'MODERATOR';

    return (
        <div className="page">
            <p><Link to={`/categories/${thread.categoryId}`}>← {thread.categoryName}</Link></p>

            <div id="jump-banner"></div>

            <div className="post original-post">
                <div className="page-header">
                    <h1>{thread.title}</h1>
                    {isModerator && (
                        <button className="button-danger" onClick={handleDeleteThread}>
                            Delete thread
                        </button>
                    )}
                </div>
                <p className="muted">
                    by <Link to={`/users/${thread.authorUsername}`}>{thread.authorUsername}</Link>
                    {' · '}
                    {formatDate(thread.createdAt)}
                </p>
                <p className="post-body" dangerouslySetInnerHTML={{ __html: thread.body }} />
            </div>

            <h2>Replies ({thread.posts.length})</h2>

            {thread.posts.length === 0 && <p className="muted">No replies yet.</p>}

            {thread.posts.map((post) => (
                <PostItem key={post.id} post={post} />
            ))}

            {user ? (
                <ReplyForm threadId={thread.id} onReplyAdded={handleReplyAdded} />
            ) : (
                <p className="muted"><Link to="/login">Log in</Link> to reply.</p>
            )}
        </div>
    );
}