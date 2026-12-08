import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const DELIVERY_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const AgentPanel = () => {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubMessage, setHubMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHubs = async () => {
      try {
        const data = await apiRequest('/api/v1/hubs');
        setHubs(data.hubs || []);
      } catch (err) {
        setError(err.message || 'Unable to load hubs.');
      } finally {
        setHubsLoading(false);
      }
    };

    loadHubs();
  }, []);

  const handleToggleHub = async (hubId) => {
    setError('');
    setHubMessage('');
    try {
      const data = await apiRequest(`/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setHubMessage(
        `${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Not Operational'}.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update hub status.');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Panel</h1>
          <p className="page-subtitle">
            Manage courier hub availability and view parcel delivery flow.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {hubMessage && <div className="alert alert-success">{hubMessage}</div>}

      <div className="agent-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            Parcel Status Updates
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            Placeholder for parcel status updates. Parcels advance strictly one step forward along:
          </p>
          <div className="flow-steps">
            {DELIVERY_FLOW.map((step, idx) => (
              <React.Fragment key={step}>
                <span className="flow-pill">{step}</span>
                {idx < DELIVERY_FLOW.length - 1 && <span>→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            Hub Operational Controls
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            Toggle hub availability (`PATCH /api/v1/hubs/:id`). Toggling invalidates the hub cache.
          </p>

          {hubsLoading ? (
            <div className="loading-text">Loading hubs...</div>
          ) : (
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{hub.name}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                      {hub.city} – {hub.pincode}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: hub.isOperational ? 'var(--success)' : '#6b7280',
                      }}
                    >
                      {hub.isOperational ? 'Operational' : 'Inactive'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      Toggle Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
