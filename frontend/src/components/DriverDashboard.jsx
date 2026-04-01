import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BinStatusTable from './BinStatusTable';
import RouteForm from './RouteForm';
import RouteResult from './RouteResult';

const API_BASE = 'http://localhost:5000/api';

const DriverDashboard = ({ driverId, user }) => {
    const [driver, setDriver] = useState(null);
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [routeResult, setRouteResult] = useState(null);
    const [isCalculating, setIsCalculating] = useState(false);

    // Fetch driver info
    useEffect(() => {
        const fetchDriver = async () => {
            try {
                const res = await axios.get(`${API_BASE}/drivers/${driverId}`);
                setDriver(res.data);
            } catch (err) {
                console.error("Error fetching driver:", err);
            }
        };
        fetchDriver();
    }, [driverId]);

    // Fetch bins every 3 seconds for real-time feel
    useEffect(() => {
        const fetchBins = async () => {
            try {
                const res = await axios.get(`${API_BASE}/bins/${driverId}`);
                setBins(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching bins:", err);
            }
        };

        fetchBins();
        const interval = setInterval(fetchBins, 3000); // 3 sec loop
        return () => clearInterval(interval);
    }, [driverId]);

    const handleGetRoute = async (currentStreet, optionalStreet) => {
        if (!currentStreet) return alert("Please select a current street");

        setIsCalculating(true);
        try {
            const res = await axios.post(`${API_BASE}/route`, {
                driverId,
                currentStreet,
                optionalStreet
            });
            setRouteResult(res.data);
        } catch (err) {
            console.error("Route Error", err);
            alert("Error calculating route. Backend might be down.");
        } finally {
            setIsCalculating(false);
        }
    };

    if (loading || !driver) return <div style={{ textAlign: "center", padding: "3rem" }}>Connecting to Server & Loading IoT Data... 📡</div>;

    return (
        <div className="grid">
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(0, 255, 204, 0.05))', borderLeft: '4px solid var(--primary)' }}>
                <div>
                    <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontFamily: "'Space Grotesk', sans-serif" }}>
                        <span className="glow-text" style={{ color: 'var(--primary)' }}>Welcome {user?.username}</span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginLeft: '10px' }}>
                            (Assigned Region: {driver.name.replace(' Driver', '')})
                        </span>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Coverage Area: <em style={{ color: '#fff' }}>{driver.assignedStreets.join(', ')}</em></p>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <div className="badge badge-safe" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid var(--safe)' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--safe)', boxShadow: '0 0 10px var(--safe)' }}></div>
                        LIVE RELAY ONLINE
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Secure Connection</span>
                </div>
            </div>

            <div className="grid grid-cols-2">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <RouteForm
                        assignedStreets={driver.assignedStreets}
                        onCalculate={handleGetRoute}
                        isCalculating={isCalculating}
                    />
                    {routeResult && <RouteResult result={routeResult} driverId={driverId} />}
                </div>

                <div className="card">
                    <BinStatusTable bins={bins} />
                </div>
            </div>
        </div>
    );
};

export default DriverDashboard;
