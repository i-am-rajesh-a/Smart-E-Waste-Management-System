import React, { useState } from 'react';
import DriverDashboard from './components/DriverDashboard';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import { LogOut, ShieldCheck, Truck, Zap } from 'lucide-react';
import Home from './components/Home';
import './index.css';

function App() {
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);
    const [cities, setCities] = useState([]);

    React.useEffect(() => {
        if (user) {
            fetch('http://localhost:5000/api/cities')
                .then(res => res.json())
                .then(data => setCities(data))
                .catch(err => console.error(err));
        }
    }, [user]);

    const handleLogout = () => setUser(null);

    // Guard UI
    if (!user) {
        if (!showLogin) {
            return <Home onGetStarted={() => setShowLogin(true)} />;
        }
        return (
            <div className="app-container">
                <Login onLoginSuccess={setUser} onBack={() => setShowLogin(false)} />
            </div>
        );
    }

    return (
        <div className="app-container">
            <header>
                <div>
                    <h1 className="glow-text">
                        <Zap size={36} color="var(--primary)" style={{ verticalAlign: 'middle', marginRight: '10px' }} />
                        Smart E-Waste Engine
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', letterSpacing: '0.05em' }}>
                        {user.role === 'admin' ? <ShieldCheck size={20} color="var(--warning)" /> : <Truck size={20} color="var(--primary)" />}
                        Authenticated as: <strong>{user.name}</strong> <span className="badge badge-safe">{user.role}</span>
                    </p>
                </div>
                <div>
                    <button
                        onClick={handleLogout}
                        style={{
                            background: 'rgba(255, 51, 102, 0.1)',
                            color: 'var(--danger)',
                            border: '1px solid rgba(255, 51, 102, 0.3)',
                            boxShadow: '0 0 10px rgba(255, 51, 102, 0.1)',
                        }}
                    >
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </header>

            <main>
                {user.role === 'admin' ? (
                    <AdminDashboard user={user} />
                ) : (
                    // Drivers are automatically hard-locked securely to their assigned driverId from the DB role setup!
                    <DriverDashboard key={user.driverId} driverId={user.driverId} user={user} />
                )}
            </main>
        </div>
    );
}

export default App;
