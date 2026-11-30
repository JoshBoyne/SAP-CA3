import { formatDate } from '../utils/formatDate';

export default function PostItem({ post }) {
    return (
        <div className="post" id={`post-${post.id}`}>
            <p className="muted">
                {post.authorUsername} · {formatDate(post.createdAt)}
            </p>
            <p className="post-body">{post.body}</p>
        </div>
    );
}