import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function EditProfilePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ gamertag: '', discordHandle: '', bio: '' });
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.get('/users/me')
            .then((profile) => {
                setForm({
                    gamertag: profile.gamertag || '',
                    discordHandle: profile.discordHandle || '',
                    bio: profile.bio || '',
                });
                setLoaded(true);
            })
            .catch((err) => setError(err.message));
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await api.put('/users/me', form);
            navigate(`/users/${user.username}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (!loaded && !error) {
        return <div className="page"><p>Loading...</p></div>;
    }

    return (
        <div className="page form-page wide">
            <p><Link to={`/users/${user.username}`}>← Back to profile</Link></p>
            <h1>Edit profile</h1>

            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <label>
                    Gamertag
                    <input name="gamertag" value={form.gamertag} onChange={handleChange} maxLength={50} />
                </label>

                <label>
                    Discord handle (only visible to you)
                    <input name="discordHandle" value={form.discordHandle} onChange={handleChange} maxLength={50} />
                </label>

                <label>
                    Bio
                    <textarea name="bio" rows={5} value={form.bio} onChange={handleChange} maxLength={500} />
                </label>

                <button type="submit" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save changes'}
                </button>
            </form>
        </div>
    );
}