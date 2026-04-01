import React, { useState } from 'react';
import axios from 'axios';
import { Lock, User, Mail, ArrowLeft } from 'lucide-react';

const Login = ({ onLoginSuccess, onBack }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Forgot Password State
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [forgotMessage, setForgotMessage] = useState(null);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setForgotMessage(null);
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });
            if (res.data.success) {
                onLoginSuccess(res.data.user);
            }
        } catch (err) {
            setError(err.response?.data?.error || "Connection failed. Please check credentials.");
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setError(null);
        setForgotMessage(null);
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/auth/forgot-password', { username, email });
            // Handle SNS confirmed/pending states elegantly
            if (res.status === 202) {
                setForgotMessage(res.data.message);
                setError(null); // Just gently show the AWS notification in green/blue
            } else {
                setForgotMessage("Success! Check your email for your new temporary password.");
                setIsForgotPassword(false); // return to login screen
            }
        } catch (err) {
            setError(err.response?.data?.error || "Error requesting password reset.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', position: 'relative' }}>
            {onBack && (
                <button
                    onClick={onBack}
                    style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'transparent', color: 'var(--text-secondary)', border: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: 'none' }}
                >
                    <ArrowLeft size={20} /> <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1rem' }}>Back to Network</span>
                </button>
            )}
            <div className="card" style={{ width: '100%', maxWidth: '420px', textAlign: 'center', padding: '2.5rem', borderTop: '4px solid var(--primary)', animation: 'fadeIn 0.6s ease-out' }}>
                <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: "'Space Grotesk', sans-serif" }}>
                    <span className="glow-text" style={{ color: 'var(--primary)' }}>
                        {isForgotPassword ? 'Password Recovery' : 'System Access'}
                    </span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '0.95rem', letterSpacing: '0.05em' }}>
                    {isForgotPassword
                        ? 'Enter your Username and Email to receive a new temporary password via AWS SNS.'
                        : 'Securely authenticate to access Route Navigation or Admin Core.'}
                </p>

                {error && (
                    <div style={{ background: 'rgba(2ef, 68, 68, 0.1)', color: 'var(--danger, #ef4444)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #ef4444' }}>
                        {error}
                    </div>
                )}

                {forgotMessage && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--safe)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--safe)' }}>
                        {forgotMessage}
                    </div>
                )}

                {isForgotPassword ? (
                    <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ position: 'relative' }}>
                            <User style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--warning)', width: '20px', zIndex: 10 }} />
                            <input
                                type="text"
                                placeholder="Username (e.g., DRV001)"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                style={{ paddingLeft: '3rem' }}
                            />
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Mail style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--warning)', width: '20px', zIndex: 10 }} />
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{ paddingLeft: '3rem' }}
                            />
                        </div>

                        <button type="submit" disabled={loading} style={{ marginTop: '1rem', width: '100%', background: 'linear-gradient(135deg, var(--warning), #ff8800)', boxShadow: '0 4px 15px rgba(255, 170, 0, 0.3)' }}>
                            {loading ? 'Processing...' : 'Reset Password'}
                        </button>

                        <button type="button" onClick={() => { setIsForgotPassword(false); setError(null); setForgotMessage(null); }} style={{ background: 'transparent', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            <ArrowLeft size={16} /> Back to Login
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ position: 'relative' }}>
                            <User style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--primary)', width: '20px', zIndex: 10 }} />
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                style={{ paddingLeft: '3rem' }}
                            />
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--primary)', width: '20px', zIndex: 10 }} />
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{ paddingLeft: '3rem' }}
                            />
                        </div>

                        <button type="submit" disabled={loading} style={{ marginTop: '1rem', width: '100%' }}>
                            {loading ? 'Authenticating...' : 'Secure Login'}
                        </button>

                        <button type="button" onClick={() => { setIsForgotPassword(true); setError(null); setForgotMessage(null); }} style={{ background: 'transparent', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.5rem' }}>
                            Forgot Password?
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Login;
