import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ReportButton from './ReportButton';
import { formatDate } from '../utils/formatDate';

export default function PostItem({ post }) {
    const { user } = useAuth();
    const canReport = user && user.username !== post.authorUsername;

    return (
        <div className="post" id={`post-${post.id}`}>
            <p className="muted">
                <Link to={`/users/${post.authorUsername}`}>{post.authorUsername}</Link>
                {' · '}
                {formatDate(post.createdAt)}
                {' · '}
                <a href={`#post-${post.id}`} title="Link to this reply">#</a>
            </p>
            <p className="post-body" dangerouslySetInnerHTML={{ __html: post.body }} />

            {canReport && (
                <div className="post-footer">
                    <ReportButton postId={post.id} />
                </div>
            )}
        </div>
    );
}