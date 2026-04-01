import React, { useState } from 'react';
import { Map, Zap } from 'lucide-react';

const RouteForm = ({ assignedStreets, onCalculate, isCalculating }) => {
    const [currentStreet, setCurrentStreet] = useState('');
    const [optionalStreet, setOptionalStreet] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!currentStreet) return;
        onCalculate(currentStreet, optionalStreet);
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Map style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 5px var(--primary))' }} size={28} />
                <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.4rem', color: 'var(--text-primary)' }}>Route Dispatch Engine</h3>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Your Current Location (Node)
                    </label>
                    <select
                        value={currentStreet}
                        onChange={(e) => setCurrentStreet(e.target.value)}
                        required
                    >
                        <option value="" disabled>Select Starting Street</option>
                        {assignedStreets.map(street => (
                            <option key={street} value={street}>{street}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Optional: Ad hoc collect point
                    </label>
                    <input
                        type="text"
                        value={optionalStreet}
                        onChange={(e) => setOptionalStreet(e.target.value)}
                        placeholder="e.g. MG Road, Dadar..."
                    />
                </div>

                <button
                    type="submit"
                    disabled={isCalculating || !currentStreet}
                    style={{ marginTop: '0.5rem' }}
                >
                    {isCalculating ? (
                        <>Computing Graph Path...</>
                    ) : (
                        <>
                            <Zap size={18} />
                            GET OPTIMAL ROUTE
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default RouteForm;
