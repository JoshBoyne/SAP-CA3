import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PostItem from '../components/PostItem';
import ReplyForm from '../components/ReplyForm';
import { formatDate } from '../utils/formatDate';

export default function ThreadPage() {
    const { id } = useParams();
    const { user } = useAuth();

    const [thread, setThread] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/threads/${id}`)
            .then(setThread)
            .catch((err) => setError(err.message));
    }, [id]);

    const handleReplyAdded = (newPost) => {
        setThread((prev) => ({ ...prev, posts: [...prev.posts, newPost] }));
    };

    if (error) {
        return <div className="page"><p className="error">{error}</p></div>;
    }

    if (!thread) {
        return <div className="page"><p>Loading...</p></div>;
    }

    return (
        <div className="page">
            <p><Link to={`/categories/${thread.categoryId}`}>← {thread.categoryName}</Link></p>

            <div className="post original-post">
                <h1>{thread.title}</h1>
                <p className="muted">
                    by <Link to={`/users/${thread.authorUsername}`}>{thread.authorUsername}</Link>
                    {' · '}
                    {formatDate(thread.createdAt)}
                </p>
                <p className="post-body">{thread.body}</p>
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