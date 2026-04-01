import React from 'react';
import { Radio, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

const BinStatusTable = ({ bins }) => {
    const getStatusBadge = (fill) => {
        if (fill >= 70) return <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><AlertTriangle size={14} /> Critical</span>;
        if (fill >= 40) return <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><AlertCircle size={14} /> At Capacity</span>;
        return <span className="badge badge-safe" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><CheckCircle size={14} /> Empty / Low</span>;
    };

    return (
        <div>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary)', fontFamily: "'Space Grotesk', sans-serif" }}>
                <Radio className="glow-text" /> Live Sensor Feed (IoT)
            </h3>

            <div style={{ overflowX: 'auto', borderRadius: '12px', background: 'rgba(0,0,0,0.2)' }}>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Location</th>
                            <th>Fill Level</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bins.map((bin) => (
                            <tr key={bin.binId} className="table-row">
                                <td style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>{bin.binId}</td>
                                <td>{bin.street}</td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{
                                            width: '80px',
                                            height: '8px',
                                            backgroundColor: 'rgba(255,255,255,0.05)',
                                            borderRadius: '4px',
                                            overflow: 'hidden',
                                            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'
                                        }}>
                                            <div style={{
                                                width: `${Math.min(100, bin.fillLevel)}%`,
                                                height: '100%',
                                                backgroundColor: bin.fillLevel >= 70 ? 'var(--danger)' : bin.fillLevel >= 40 ? 'var(--warning)' : 'var(--safe)',
                                                boxShadow: `0 0 10px ${bin.fillLevel >= 70 ? 'var(--danger)' : bin.fillLevel >= 40 ? 'var(--warning)' : 'var(--safe)'}`,
                                                transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                                            }}></div>
                                        </div>
                                        <span style={{ fontSize: '0.9rem' }}>{Math.round(bin.fillLevel)}%</span>
                                    </div>
                                </td>
                                <td>{getStatusBadge(bin.fillLevel)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {bins.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                        <AlertCircle size={40} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                        <p style={{ margin: 0, fontSize: '1.1rem' }}>No bin sensors initialized for this grid.</p>
                        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', fontStyle: 'italic' }}>Please ensure the backend IoT simulator is transmitting data.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BinStatusTable;
