import React, { useState, useEffect } from 'react';
import { Route, MessageSquare, Navigation, CheckCircle, Mail, Send } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import polylineUtil from '@mapbox/polyline';

// Fix for default Leaflet marker icons not showing up in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const blueIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// A simple dictionary mapping nodes to coordinates for mapping
const ST_COORDS = {
    "Guindy Main Road": [13.0101, 80.2156],
    "Guindy 2nd Street": [13.0085, 80.2225],
    "Saidapet West Street": [13.0211, 80.2211],
    "Saidapet West": [13.0211, 80.2211],
    "Perungudi Dump Yard": [12.9501, 80.2301],
    "Dump Store": [12.9501, 80.2301],
    "Perungudi Estate": [12.9551, 80.2351],
    "Besant Nagar Beach Road": [12.9951, 80.2651],
    "OMR Toll Plaza": [12.9651, 80.2401],
    "Taramani Link Road": [12.9851, 80.2351],
    "Adyar 1st Avenue": [13.0011, 80.2501],
    "Velachery Main Road": [12.9801, 80.2221],
    "Thiruvanmiyur RTO Road": [12.9821, 80.2581],
    "Default": [13.0000, 80.2000]
};

const RouteResult = ({ result, driverId }) => {
    const [roadPath, setRoadPath] = useState([]);
    const [email, setEmail] = useState('');
    const [emailStatus, setEmailStatus] = useState(null);
    const [isSendingEmail, setIsSendingEmail] = useState(false);

    const handleSendEmail = async () => {
        if (!email) return alert('Please enter an email address.');
        setIsSendingEmail(true);
        setEmailStatus(null);
        try {
            const res = await fetch('http://localhost:5000/api/route/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, driverId, routeResult: result })
            });
            const data = await res.json();
            if (data.success) {
                setEmailStatus('success');
            } else if (data.message && data.message.includes('confirm')) {
                alert(`AWS Notification: ${data.message}`);
                setEmailStatus('pending'); // Just reset slightly so they know it didn't fully fail
            } else {
                alert(`Error: ${data.error || 'Failed to send payload'}`);
                setEmailStatus('error');
            }
        } catch (e) {
            console.error(e);
            setEmailStatus('error');
        } finally {
            setIsSendingEmail(false);
        }
    };

    useEffect(() => {
        if (!result || !result.orderedRoute || result.orderedRoute.length < 2) {
            setRoadPath([]);
            return;
        }

        const fetchRoadPath = async () => {
            try {
                // OSRM requires coordinates in [longitude, latitude] format
                const routePositions = result.orderedRoute.map(street =>
                    (result.routeCoordinates && result.routeCoordinates[street]) || ST_COORDS[street] || ST_COORDS["Default"]
                );
                const coordString = routePositions.map(pos => `${pos[1]},${pos[0]}`).join(';');

                const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=polyline`);
                const data = await response.json();

                if (data.routes && data.routes.length > 0) {
                    // Decode the polyline string returned by OSRM to a list of [lat, lng]
                    const decodedPath = polylineUtil.decode(data.routes[0].geometry);
                    setRoadPath(decodedPath);
                } else {
                    console.warn(`OSRM Route missing, applying strict Direct-Path Fallback for: ${coordString}`);
                    setRoadPath(routePositions);
                }
            } catch (err) {
                console.error("OSRM fetch error:", err);
                const routePositions = result.orderedRoute.map(street =>
                    (result.routeCoordinates && result.routeCoordinates[street]) || ST_COORDS[street] || ST_COORDS["Default"]
                );
                setRoadPath(routePositions);
            }
        };

        fetchRoadPath();
    }, [result]);

    if (!result || !result.orderedRoute || result.orderedRoute.length === 0) {
        return (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem', textAlign: 'center' }}>
                <CheckCircle size={48} color="var(--safe)" style={{ marginBottom: '1rem' }} />
                <h3>All Clear!</h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                    No bins in your assigned streets have reached the 70% threshold.
                </p>
            </div>
        );
    }

    // Extract latlng positions for markers utilizing backend dynamic coordinate map
    const markerPositions = result.orderedRoute.map(street =>
        (result.routeCoordinates && result.routeCoordinates[street]) || ST_COORDS[street] || ST_COORDS["Default"]
    );
    const mapCenter = markerPositions[0] || [13.0067, 80.2206];

    return (
        <div className="card" style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary)', fontFamily: "'Space Grotesk', sans-serif" }}>
                <Route className="glow-text" size={24} />
                Optimized Path Preview
            </h3>

            <div style={{ padding: '1.5rem', backgroundColor: 'rgba(5, 5, 10, 0.4)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Distance</p>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)', fontFamily: "'Space Grotesk', sans-serif" }}>{result.estimatedDistance} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>km</span></p>
                    </div>
                    <div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bins to Collect</p>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--warning)', fontFamily: "'Space Grotesk', sans-serif", filter: 'drop-shadow(0 0 5px var(--warning))' }}>{result.selectedBins.length}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Driver SMS</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: result.smsStatus.includes('Error') ? 'var(--warning)' : 'var(--safe)', background: result.smsStatus.includes('Error') ? 'var(--warning-bg)' : 'var(--safe-bg)', padding: '0.3rem 0.8rem', borderRadius: '20px', border: `1px solid ${result.smsStatus.includes('Error') ? 'rgba(255, 170, 0, 0.3)' : 'rgba(0, 255, 204, 0.3)'}` }}>
                            <MessageSquare size={14} />
                            <span style={{ fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' }}>{result.smsStatus.includes('mock') ? 'Mocked OK' : result.smsStatus}</span>
                        </div>
                    </div>
                </div>

                {/* Email Sending Feature */}
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}><Mail size={16} /> Send Route Copy via AWS SNS</p>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input
                            type="email"
                            placeholder="Driver Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                        />
                        <button
                            onClick={handleSendEmail}
                            disabled={isSendingEmail || !email}
                            style={{
                                background: emailStatus === 'success' ? 'var(--safe)' : '',
                                padding: '0.85rem 1.5rem',
                            }}
                        >
                            <Send size={16} /> {isSendingEmail ? 'Sending...' : emailStatus === 'success' ? 'Sent!' : 'Dispatch Email'}
                        </button>
                    </div>
                </div>

                {/* --- MAP INTEGRATION START --- */}
                <div style={{ height: '350px', width: '100%', marginBottom: '2rem', borderRadius: '12px', overflow: 'hidden', border: '2px solid rgba(0, 255, 204, 0.2)', boxShadow: '0 5px 20px rgba(0, 0, 0, 0.5)' }}>
                    <MapContainer center={mapCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {markerPositions.map((pos, index) => (
                            <Marker key={index} position={pos} icon={index === 0 ? blueIcon : index === markerPositions.length - 1 ? redIcon : greenIcon}>
                                <Popup>
                                    <div style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                                        <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--primary)' }}>
                                            {index === 0 ? "Start Point" : result.orderedRoute[index] || "Node"}
                                        </strong>
                                        <span style={{ color: '#555' }}>
                                            {index === markerPositions.length - 1 ? "Dropoff Dump Facility" : `Waypoint ${index}`}
                                        </span>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                        {roadPath.length > 0 && <Polyline positions={roadPath} color="var(--primary)" weight={6} opacity={0.8} dashArray="10, 10" lineJoin="round" />}
                    </MapContainer>
                </div>
                {/* --- MAP INTEGRATION END --- */}

                <div>
                    <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                        Turn-by-Turn Waypoints:
                    </h4>

                    <div style={{ position: 'relative', paddingLeft: '2rem' }}>
                        {/* Vertical Line */}
                        <div style={{ position: 'absolute', left: '0.65rem', top: '10px', bottom: '10px', width: '2px', backgroundColor: '#334155' }}></div>

                        {result.orderedRoute.map((node, index) => (
                            <div key={index} style={{ position: 'relative', marginBottom: index === result.orderedRoute.length - 1 ? 0 : '1.5rem' }}>
                                {/* Node Dot */}
                                <div style={{
                                    position: 'absolute',
                                    left: '-2rem',
                                    top: '0.25rem',
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    backgroundColor: index === 0 ? 'var(--safe)' : index === result.orderedRoute.length - 1 ? 'var(--danger)' : 'var(--primary)',
                                    border: '2px solid #0f172a',
                                    zIndex: 10
                                }}></div>

                                <h4 style={{ margin: 0, fontWeight: '500' }}>
                                    {index === 0 && 'Start: '}
                                    {index === result.orderedRoute.length - 1 && 'End: '}
                                    {node}
                                </h4>

                                {index < result.orderedRoute.length - 1 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        <Navigation size={14} /> Drive to next point
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RouteResult;
