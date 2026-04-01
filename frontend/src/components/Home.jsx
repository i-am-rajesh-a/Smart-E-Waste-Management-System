import React from 'react';
import { ArrowRight, Activity, Map, CloudLightning, Shield, Cpu, ExternalLink, Database, Navigation, Mail, ArrowDown, Share2, Users } from 'lucide-react';

const Home = ({ onGetStarted }) => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Nav Header */}
            <header style={{ padding: '2rem 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--primary), #3b82f6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 15px rgba(0, 255, 204, 0.4)'
                    }}>
                        <Map color="#000" size={24} />
                    </div>
                    <h2 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.5rem', color: 'var(--text-primary)' }}>
                        <span className="glow-text">Smart Waste Management and Route Optimization Engine</span>
                    </h2>
                </div>
                <div>
                    <button onClick={onGetStarted} style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}>
                        Access Portal
                    </button>
                </div>
            </header>

            {/* Main Hero Section */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 5%', textAlign: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(0, 255, 204, 0.05) 0%, transparent 60%)', zIndex: -1, pointerEvents: 'none' }}></div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', background: 'rgba(0, 255, 204, 0.1)', border: '1px solid rgba(0, 255, 204, 0.3)', borderRadius: '999px', marginBottom: '2rem', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <Activity size={14} /> System v2.0 Online
                </div>

                <h1 style={{ fontSize: '4.5rem', lineHeight: '1.1', marginBottom: '1.5rem', fontFamily: "'Space Grotesk', sans-serif" }}>
                    Next-Gen Infrastructure for<br />
                    <span style={{ background: 'linear-gradient(to right, #00ffcc, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Urban Waste Logistics</span>
                </h1>

                <p style={{ maxWidth: '800px', fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem', lineHeight: '1.6' }}>
                    Empowering city administrators and fleet drivers with real-time IoT sensor data, Dijkstra's algorithm-powered autonomous routing, and resilient cloud integration. Achieve maximum sustainability and operational efficiency.
                </p>

                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <button onClick={onGetStarted} style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                        Get Started <ArrowRight size={20} />
                    </button>
                    <button onClick={() => document.getElementById('architecture').scrollIntoView({ behavior: 'smooth' })} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'var(--text-primary)', boxShadow: 'none' }}>
                        System Architecture <ExternalLink size={18} />
                    </button>
                </div>

                {/* Features Grid */}
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '6rem', width: '100%', maxWidth: '1200px', textAlign: 'left' }}>
                    <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(0, 255, 204, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: '1px solid rgba(0, 255, 204, 0.2)' }}>
                            <Cpu size={24} color="var(--primary)" />
                        </div>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Live IoT Streams</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Synthetic simulation of thousands of distributed sensors across multiple urban grids, evaluating regional fill-levels natively in real-time.</p>
                    </div>

                    <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                            <Map size={24} color="#3b82f6" />
                        </div>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Graph Routing Engine</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Automated Dijkstra pathway optimization to map the absolute shortest trajectory, parsing OpenStreetMap APIs iteratively.</p>
                    </div>

                    <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                            <CloudLightning size={24} color="var(--warning)" />
                        </div>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>AWS Cloud Native</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Integrated with AWS Simple Notification Service (SNS) and advanced event architectures to rapidly dispatch data to edge-clients safely.</p>
                    </div>
                </div>

                {/* System Architecture Flow */}
                <div id="architecture" style={{ marginTop: '8rem', width: '100%', maxWidth: '1200px', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '3rem', marginBottom: '4rem', fontFamily: "'Space Grotesk', sans-serif" }}>System Architecture <span style={{ color: 'var(--primary)' }}>Flow</span></h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', position: 'relative' }}>
                        {/* Step 1 & 2 Layer */}
                        <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
                            <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)', border: '1px solid rgba(0, 255, 204, 0.1)', textAlign: 'left', position: 'relative' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Share2 color="var(--primary)" /> Graph-Based Bin Network
                                </h3>
                                <p style={{ color: 'var(--text-secondary)' }}>
                                    The system represents waste bins as nodes and roads between bins as edges. This structure helps in organizing the waste collection network efficiently.
                                </p>
                            </div>

                            <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)', border: '1px solid rgba(139, 92, 246, 0.1)', textAlign: 'left', position: 'relative' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Shield color="#8b5cf6" /> Admin Management System
                                </h3>
                                <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', margin: 0 }}>
                                    <li style={{ marginBottom: '0.5rem' }}>The admin can add bins, delete bins, and create connections between nodes.</li>
                                    <li>All bin and road data are securely stored and managed in <strong>DynamoDB</strong>.</li>
                                </ul>
                            </div>
                        </div>

                        {/* Middle Arrow Connector Desktop Only */}
                        <div style={{ display: 'flex', justifyContent: 'center', opacity: 0.5 }}>
                            <ArrowDown size={40} color="var(--primary)" />
                        </div>

                        {/* Step 3 & 4 Layer */}
                        <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
                            <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)', border: '1px solid rgba(59, 130, 246, 0.1)', textAlign: 'left' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Users color="#3b82f6" /> Driver Route Request
                                </h3>
                                <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', margin: 0 }}>
                                    <li style={{ marginBottom: '0.5rem' }}>Truck drivers can securely log in and view their assigned regional collection area.</li>
                                    <li>Drivers actuate the Route Engine to query the current IoT status of all nodes in their grid.</li>
                                </ul>
                            </div>

                            <div className="card" style={{ padding: '2rem', background: 'rgba(5, 5, 10, 0.6)', border: '1px solid rgba(245, 158, 11, 0.1)', textAlign: 'left' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Navigation color="var(--warning)" /> Optimal Route Calculation
                                </h3>
                                <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', margin: 0 }}>
                                    <li style={{ marginBottom: '0.5rem' }}>The backend algorithm recursively calculates the best route using <strong>Dijkstra's shortest path</strong>.</li>
                                    <li>The optimized path avoids un-filled bins logically, displays on the interactive map, and routes via email.</li>
                                </ul>
                            </div>
                        </div>

                        {/* Final Step Layer */}
                        <div style={{ display: 'flex', justifyContent: 'center', opacity: 0.5 }}>
                            <ArrowDown size={40} color="var(--primary)" />
                        </div>

                        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(0,255,204,0.05), rgba(59,130,246,0.05))', border: '1px solid rgba(0, 255, 204, 0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '16px' }}><Cpu size={48} color="var(--primary)" /></div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Sensor Data</span>
                                </div>
                                <ArrowRight color="var(--text-secondary)" />
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '16px' }}><Database size={48} color="#8b5cf6" /></div>
                                    <span style={{ color: 'var(--text-secondary)' }}>DynamoDB Store</span>
                                </div>
                                <ArrowRight color="var(--text-secondary)" />
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '16px' }}><Navigation size={48} color="#3b82f6" /></div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Driver Dashboard</span>
                                </div>
                                <ArrowRight color="var(--text-secondary)" />
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '16px' }}><Mail size={48} color="var(--warning)" /></div>
                                    <span style={{ color: 'var(--text-secondary)' }}>AWS SNS Email</span>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', maxWidth: '800px', marginTop: '1rem', fontStyle: 'italic' }}>
                                End-to-end traversal mapping: The backend computes maximum efficiency matrices and pushes exact driving coordinates directly to the truck driver's email portal.
                            </p>
                        </div>

                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer style={{ padding: '2rem 5%', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Shield size={16} /> Secure E-Waste Management System
                </div>
                <div>
                    &copy; {new Date().getFullYear()} WasteRoute Tech. Administered by Prototype AI.
                </div>
            </footer>
        </div>
    );
};

export default Home;
