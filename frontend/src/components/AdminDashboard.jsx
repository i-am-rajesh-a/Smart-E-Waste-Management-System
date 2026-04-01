import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { PlusCircle, MapPin, Map } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const AdminDashboard = ({ user }) => {
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form 1: New Region
    const [regionCityName, setRegionCityName] = useState('');
    const [regionDriverId, setRegionDriverId] = useState('');
    const [regionDumpStore, setRegionDumpStore] = useState('');
    const [addingRegion, setAddingRegion] = useState(false);

    // Form 2: New Street
    const [streetCityId, setStreetCityId] = useState('');
    const [streetName, setStreetName] = useState('');
    const [streetDist, setStreetDist] = useState(5.0);
    const [streetLat, setStreetLat] = useState('');
    const [streetLng, setStreetLng] = useState('');
    const [addingStreet, setAddingStreet] = useState(false);

    // Editing State
    const [editingCityId, setEditingCityId] = useState(null);
    const [editDumpStoreName, setEditDumpStoreName] = useState('');
    const [editDumpSuggestions, setEditDumpSuggestions] = useState([]);

    const [editingDriverCityId, setEditingDriverCityId] = useState(null);
    const [editDriverIdInput, setEditDriverIdInput] = useState('');

    // Location API States
    const [citySuggestions, setCitySuggestions] = useState([]);
    const [streetSuggestions, setStreetSuggestions] = useState([]);
    const [dumpSuggestions, setDumpSuggestions] = useState([]);

    const searchTimeout = useRef(null);
    const searchEditTimeout = useRef(null);

    const handleSearchLocation = (query, type) => {
        if (!query) {
            if (type === 'city') setCitySuggestions([]);
            else if (type === 'street') setStreetSuggestions([]);
            else if (type === 'dump') setDumpSuggestions([]);
            return;
        }

        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        searchTimeout.current = setTimeout(async () => {
            try {
                let queryParam = query;

                // Limit search exclusively to the targeted City Region array to prevent wrong coordinates fetched globally
                if (type === 'street' && streetCityId) {
                    const targetCity = cities.find(c => c.cityId === streetCityId);
                    if (targetCity && targetCity.cityName) {
                        queryParam = query + ', ' + targetCity.cityName;
                    }
                } else if (type === 'dump' && regionCityName) {
                    queryParam = query + ', ' + regionCityName;
                }

                const res = await axios.get(`${API_BASE}/location/search`, {
                    params: { q: queryParam, limit: 5 }
                });

                if (type === 'city') setCitySuggestions(res.data);
                else if (type === 'street') setStreetSuggestions(res.data);
                else if (type === 'dump') setDumpSuggestions(res.data);
            } catch (e) {
                console.error("Nominatim Error:", e);
            }
        }, 800); // Debounce API calls to prevent 403 blocks from OSM
    };

    // Dedicated search handler to limit the inline Edit input strictly inside its current Region Name boundaries
    const handleSearchEditDump = (query, cityName) => {
        if (!query) {
            setEditDumpSuggestions([]);
            return;
        }

        if (searchEditTimeout.current) clearTimeout(searchEditTimeout.current);

        searchEditTimeout.current = setTimeout(async () => {
            try {
                const res = await axios.get(`${API_BASE}/location/search`, {
                    params: { q: query + ', ' + cityName, limit: 5 }
                });
                setEditDumpSuggestions(res.data);
            } catch (e) {
                console.error("Nominatim Edit Error:", e);
            }
        }, 800);
    };

    const selectCitySuggestion = (suggestion) => {
        setRegionCityName(suggestion.display_name.split(',')[0]);
        setCitySuggestions([]);
    };

    const selectStreetSuggestion = (suggestion) => {
        setStreetName(suggestion.display_name.split(',')[0]);
        setStreetLat(parseFloat(suggestion.lat).toFixed(6));
        setStreetLng(parseFloat(suggestion.lon).toFixed(6));
        setStreetSuggestions([]);
    };

    const selectDumpSuggestion = (suggestion) => {
        setRegionDumpStore(suggestion.display_name.split(',')[0]);
        setDumpSuggestions([]);
    };

    const selectEditDumpSuggestion = (suggestion) => {
        setEditDumpStoreName(suggestion.display_name.split(',')[0]);
        setEditDumpSuggestions([]);
    };

    const fetchCities = async () => {
        try {
            const res = await axios.get(`${API_BASE}/cities`);
            setCities(res.data);
            if (res.data.length > 0 && !streetCityId) {
                setStreetCityId(res.data[0].cityId);
            }
        } catch (err) {
            console.error("Failed to load cities", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCities();
    }, []);

    const handleAddRegion = async (e) => {
        e.preventDefault();
        if (!regionCityName || !regionDriverId || !regionDumpStore) return;
        setAddingRegion(true);
        try {
            await axios.post(`${API_BASE}/admin/region`, {
                cityName: regionCityName,
                driverId: regionDriverId,
                dumpStore: regionDumpStore
            });
            alert('Region Created Successfully!');
            setRegionCityName('');
            setRegionDriverId('');
            setRegionDumpStore('');
            fetchCities(); // Refresh cities
        } catch (err) {
            alert(err.response?.data?.error || 'Error adding region.');
            console.error(err);
        } finally {
            setAddingRegion(false);
        }
    };

    const handleAddStreet = async (e) => {
        e.preventDefault();
        if (!streetCityId || !streetName || !streetLat || !streetLng) return;
        setAddingStreet(true);
        try {
            await axios.post(`${API_BASE}/admin/street`, {
                cityId: streetCityId,
                streetName: streetName,
                distanceToDump: streetDist,
                lat: streetLat,
                lng: streetLng
            });
            alert('Street & Node added successfully!');
            setStreetName('');
            setStreetLat('');
            setStreetLng('');
            fetchCities(); // Refresh cities map
        } catch (err) {
            alert('Error adding street.');
            console.error(err);
        } finally {
            setAddingStreet(false);
        }
    };

    const handleDeleteRegion = async (cityId) => {
        if (!window.confirm(`Are you sure you want to completely delete Region: ${cityId}?`)) return;
        try {
            await axios.delete(`${API_BASE}/admin/region/${cityId}`);
            alert('Region removed.');
            fetchCities();
        } catch (err) {
            console.error('Error deleting region', err);
            alert('Failed to delete region.');
        }
    };

    const handleDeleteStreet = async (cityId, streetName) => {
        if (!window.confirm(`Remove street ${streetName} from ${cityId}?`)) return;
        try {
            await axios.delete(`${API_BASE}/admin/street/${cityId}/${encodeURIComponent(streetName)}`);
            fetchCities();
        } catch (err) {
            console.error('Error deleting street', err);
        }
    };

    const handleEditDumpClick = (city) => {
        setEditingCityId(city.cityId);
        setEditDumpStoreName(city.dumpStore);
        setEditDumpSuggestions([]);
    };

    const saveEditDump = async (cityId) => {
        try {
            await axios.put(`${API_BASE}/admin/region/${cityId}/dump`, { dumpStore: editDumpStoreName });
            setEditingCityId(null);
            fetchCities();
        } catch (e) {
            alert('Error updating dump yard.');
        }
    };

    const cancelEditDump = () => {
        setEditingCityId(null);
    };

    const handleEditDriverClick = (city) => {
        setEditingDriverCityId(city.cityId);
        setEditDriverIdInput(city.driverId);
    };

    const saveEditDriver = async (cityId) => {
        try {
            await axios.put(`${API_BASE}/admin/region/${cityId}/driver`, { driverId: editDriverIdInput });
            setEditingDriverCityId(null);
            fetchCities();
        } catch (e) {
            alert(e.response?.data?.error || 'Error updating driver ID.');
        }
    };

    const cancelEditDriver = () => {
        setEditingDriverCityId(null);
    };

    if (loading) return <div style={{ textAlign: "center", padding: "3rem" }}>Loading Admin Controls...</div>;

    return (
        <div className="grid">
            <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(245, 158, 11, 0.05))', borderTop: '4px solid var(--warning)' }}>
                <h2 style={{ color: 'var(--warning)', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontFamily: "'Space Grotesk', sans-serif" }}>
                    <PlusCircle size={24} className="glow-text" />
                    <span className="glow-text">Admin Node Management ({user?.username})</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '1.1rem', letterSpacing: '0.05em' }}>Dynamically provision new Database Maps directly to AWS</p>
            </div>

            <div className="grid grid-cols-2">
                {/* Add New Region/City Panel */}
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.4rem' }}>
                        <Map style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 5px var(--primary))' }} size={28} />
                        Register New City Region
                    </h3>
                    <form onSubmit={handleAddRegion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>City Name</label>
                            <div style={{ position: 'relative' }}>
                                <input type="text" value={regionCityName}
                                    onChange={(e) => { setRegionCityName(e.target.value); handleSearchLocation(e.target.value, 'city'); }}
                                    required placeholder="e.g. Coimbatore"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                                {citySuggestions.length > 0 && (
                                    <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 10, listStyle: 'none', padding: 0, margin: '0.25rem 0 0 0', maxHeight: '150px', overflowY: 'auto' }}>
                                        {citySuggestions.map((s, i) => (
                                            <li key={i} onClick={() => selectCitySuggestion(s)} style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', borderBottom: '1px solid #334155', fontSize: '0.85rem' }}>
                                                {s.display_name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Assign Driver ID</label>
                            <input type="text" value={regionDriverId} onChange={(e) => setRegionDriverId(e.target.value)} required placeholder="e.g. DRV005" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Central Dump Yard Node</label>
                            <div style={{ position: 'relative' }}>
                                <input type="text" value={regionDumpStore}
                                    onChange={(e) => { setRegionDumpStore(e.target.value); handleSearchLocation(e.target.value, 'dump'); }}
                                    required placeholder="e.g. Vellalore Dump Yard"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                                {dumpSuggestions.length > 0 && (
                                    <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 10, listStyle: 'none', padding: 0, margin: '0.25rem 0 0 0', maxHeight: '150px', overflowY: 'auto' }}>
                                        {dumpSuggestions.map((s, i) => (
                                            <li key={i} onClick={() => selectDumpSuggestion(s)} style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', borderBottom: '1px solid #334155', fontSize: '0.85rem' }}>
                                                {s.display_name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                        <button type="submit" disabled={addingRegion} style={{ marginTop: '0.5rem', background: 'var(--warning)', color: '#000' }}>
                            {addingRegion ? "Provisioning region..." : "Create Region"}
                        </button>
                    </form>
                </div>

                {/* Add New Street & Set Bin Mapping Panel */}
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <MapPin style={{ color: 'var(--safe)' }} />
                        Add New Street Node to Region
                    </h3>
                    <form onSubmit={handleAddStreet} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Target Region</label>
                            <select value={streetCityId} onChange={(e) => setStreetCityId(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }}>
                                {cities.map(c => (
                                    <option key={c.cityId} value={c.cityId}>{c.cityName}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Street Node Name</label>
                            <div style={{ position: 'relative' }}>
                                <input type="text" value={streetName}
                                    onChange={(e) => { setStreetName(e.target.value); handleSearchLocation(e.target.value, 'street'); }}
                                    required placeholder="e.g. Race Course Route"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                                {streetSuggestions.length > 0 && (
                                    <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 10, listStyle: 'none', padding: 0, margin: '0.25rem 0 0 0', maxHeight: '150px', overflowY: 'auto' }}>
                                        {streetSuggestions.map((s, i) => (
                                            <li key={i} onClick={() => selectStreetSuggestion(s)} style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', borderBottom: '1px solid #334155', fontSize: '0.85rem' }}>
                                                {s.display_name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Map Lat (Y)</label>
                                <input type="number" step="any" value={streetLat} onChange={(e) => setStreetLat(e.target.value)} required placeholder="13.002" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Map Lng (X)</label>
                                <input type="number" step="any" value={streetLng} onChange={(e) => setStreetLng(e.target.value)} required placeholder="80.223" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155' }} />
                            </div>
                        </div>

                        <button type="submit" disabled={addingStreet} style={{ marginTop: '0.5rem', background: 'var(--safe)', color: '#000' }}>
                            {addingStreet ? "Attaching network..." : "Map Custom Street Data"}
                        </button>
                    </form>
                </div>
            </div>

            {/* Interactive feedback/preview of the current DB configuration */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>Current Cloud Schema Editor:</h3>
                {cities.length > 0 ? (
                    <div style={{ maxHeight: '400px', overflowY: 'auto', background: 'var(--bg-dark)', padding: '1rem', borderRadius: '8px', border: '1px solid #334155' }}>
                        {cities.map((city) => (
                            <div key={city.cityId} style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #334155' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ color: 'var(--primary)', margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
                                        {city.cityName} (ID: {city.cityId})
                                    </h4>
                                    <button
                                        onClick={() => handleDeleteRegion(city.cityId)}
                                        style={{ background: 'transparent', color: 'var(--danger, #ef4444)', border: '1px solid #ef4444', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                                    >
                                        Delete Region
                                    </button>
                                </div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                    <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
                                        Driver ID:
                                        {editingDriverCityId === city.cityId ? (
                                            <div style={{ marginLeft: '0.5rem', display: 'inline-flex', gap: '0.5rem' }}>
                                                <input
                                                    type="text"
                                                    value={editDriverIdInput}
                                                    onChange={(e) => setEditDriverIdInput(e.target.value)}
                                                    style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155', width: '120px' }}
                                                />
                                                <button onClick={() => saveEditDriver(city.cityId)} style={{ background: 'var(--safe)', color: '#000', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Save</button>
                                                <button onClick={cancelEditDriver} style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--text-secondary)', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Cancel</button>
                                            </div>
                                        ) : (
                                            <span style={{ marginLeft: '0.5rem', color: 'var(--primary)' }}>
                                                {city.driverId}
                                                <button onClick={() => handleEditDriverClick(city)} style={{ background: 'transparent', color: 'var(--warning)', border: 'none', padding: '0 0.25rem', cursor: 'pointer', fontSize: '0.8rem', marginLeft: '0.25rem', textDecoration: 'underline' }}>
                                                    Edit
                                                </button>
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        Dump Yard:
                                        {editingCityId === city.cityId ? (
                                            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem' }}>
                                                <input
                                                    type="text"
                                                    value={editDumpStoreName}
                                                    onChange={(e) => { setEditDumpStoreName(e.target.value); handleSearchEditDump(e.target.value, city.cityName); }}
                                                    style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid #334155', width: '200px' }}
                                                />
                                                {editDumpSuggestions.length > 0 && (
                                                    <ul style={{ position: 'absolute', top: '100%', left: 0, width: '250px', background: '#1e293b', border: '1px solid #334155', borderRadius: '4px', zIndex: 20, listStyle: 'none', padding: 0, margin: '0.25rem 0 0 0', maxHeight: '150px', overflowY: 'auto' }}>
                                                        {editDumpSuggestions.map((s, i) => (
                                                            <li key={i} onClick={() => selectEditDumpSuggestion(s)} style={{ padding: '0.5rem', cursor: 'pointer', borderBottom: '1px solid #334155', fontSize: '0.8rem' }}>
                                                                {s.display_name}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                                <button onClick={() => saveEditDump(city.cityId)} style={{ background: 'var(--safe)', color: '#000', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Save</button>
                                                <button onClick={cancelEditDump} style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--text-secondary)', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Cancel</button>
                                            </div>
                                        ) : (
                                            <span style={{ marginLeft: '0.5rem', color: 'var(--primary)' }}>
                                                {city.dumpStore}
                                                <button onClick={() => handleEditDumpClick(city)} style={{ background: 'transparent', color: 'var(--warning)', border: 'none', padding: '0 0.25rem', cursor: 'pointer', fontSize: '0.8rem', marginLeft: '0.25rem', textDecoration: 'underline' }}>
                                                    Edit
                                                </button>
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div style={{ marginTop: '0.5rem' }}>
                                    <strong style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Mapped Streets ({city.availableStreets?.length || 0}):</strong>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        {city.availableStreets?.map((street, idx) => (
                                            <div key={idx} style={{ background: '#1e293b', border: '1px solid #334155', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {street}
                                                <button
                                                    onClick={() => handleDeleteStreet(city.cityId, street)}
                                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0, fontWeight: 'bold' }}
                                                    title="Remove Street"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: 'var(--text-secondary)' }}>No regions found in database.</p>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
