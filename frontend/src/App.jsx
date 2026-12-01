import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CategoryPage from './pages/CategoryPage';
import ThreadPage from './pages/ThreadPage';
import NewThreadPage from './pages/NewThreadPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import ModeratorPage from './pages/ModeratorPage';

export default function App() {
    return (
        <>
            <Navbar />
            <main className="container">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/categories/:id" element={<CategoryPage />} />
                    <Route
                        path="/categories/:id/new"
                        element={
                            <ProtectedRoute>
                                <NewThreadPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/threads/:id" element={<ThreadPage />} />
                    <Route path="/users/:username" element={<ProfilePage />} />
                    <Route
                        path="/profile/edit"
                        element={
                            <ProtectedRoute>
                                <EditProfilePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/mod"
                        element={
                            <ProtectedRoute role="MODERATOR">
                                <ModeratorPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<div className="page"><h1>Page not found</h1></div>} />
                </Routes>
            </main>
        </>
    );
}