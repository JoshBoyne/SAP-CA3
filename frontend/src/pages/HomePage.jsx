import { useAuth } from '../context/AuthContext';

export default function HomePage(){
    const {user} = useAuth();

    return (
        <div className="page">
            <h1>Welcome to the PlayerBase forum</h1>
            {user ? (
                <p>You're logged in as <strong>{user.username}</strong> ({user.role}).</p>
            ) : (
                <p>Log in or register to start posting.</p>
            )}
        </div>
    );
}