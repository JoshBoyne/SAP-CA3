import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

export default function ProfilePage() {
    const { username } = useParams();
    const { user } = useAuth();

    const [profile, setProfile] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        setProfile(null);
        setError('');
        api.get(`/users/${encodeURIComponent(username)}`)
            .then(setProfile)
            .catch((err) => setError(err.message));
    }, [username]);

    if (error) {
        return <div className="page"><p className="error">{error}</p></div>;
    }

    if (!profile) {
        return <div className="page"><p>Loading...</p></div>;
    }

    const isOwnProfile = user && user.username === profile.username;

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>{profile.username}</h1>
                    <span className="badge">{profile.role}</span>
                </div>
                {isOwnProfile && (
                    <Link to="/profile/edit" className="button">Edit profile</Link>
                )}
            </div>

            <div className="post profile-details">
                <p><strong>Gamertag:</strong> {profile.gamertag || <span className="muted">Not set</span>}</p>
                <p><strong>Bio:</strong></p>
                {profile.bio
                    ? <p className="post-body" dangerouslySetInnerHTML={{ __html: profile.bio }} />
                    : <p className="post-body"><span className="muted">No bio yet.</span></p>}
                <p className="muted">Member since {formatDate(profile.createdAt)}</p>
            </div>
        </div>
    );
}