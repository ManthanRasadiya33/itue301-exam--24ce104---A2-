import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const DELIVERY_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

const AgentPanel = () => {
  const { customer, token } = useAuth();
  const location = useLocation();
  const activeTab = new URLSearchParams(location.search).get('tab') === 'parcels' ? 'parcels' : 'dashboard';

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelMessage, setParcelMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubMessage, setHubMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAgentData = async () => {
      setError('');
      try {
        const [parcelsData, hubsData] = await Promise.all([
          apiRequest('/api/v1/parcels', { token }),
          apiRequest('/api/v1/hubs'),
        ]);
        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch (err) {
        setError(err.message || 'Unable to load agent dashboard data.');
      } finally {
        setParcelsLoading(false);
        setHubsLoading(false);
      }
    };

    loadAgentData();
  }, [token]);

  const getNextStatus = (currentStatus) => {
    const idx = DELIVERY_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= DELIVERY_FLOW.length - 1) return null;
    return DELIVERY_FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setError('');
    setParcelMessage('');
    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setParcels((prev) =>
        prev.map((p) => (p._id === parcelId ? { ...p, status: data.parcel.status } : p))
      );
      setParcelMessage(`Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`);
    } catch (err) {
      setError(err.message || 'Failed to update parcel status.');
    }
  };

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

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const totalParcels = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {activeTab === 'parcels' ? 'Parcel Management' : 'Agent Panel'}
          </h1>
          <p className="page-subtitle">
            {activeTab === 'parcels'
              ? 'Update customer parcel delivery statuses step by step.'
              : `Welcome, ${customer?.name || 'Agent'}. Manage deliveries and courier hub availability.`}
          </p>
        </div>
        {activeTab === 'dashboard' ? (
          <Link to="/agent?tab=parcels" className="btn btn-primary">
            Manage Parcels
          </Link>
        ) : (
          <div className="filter-bar">
            <label className="form-label" htmlFor="agentStatusFilter" style={{ marginBottom: 0 }}>
              Filter by status:
            </label>
            <select
              id="agentStatusFilter"
              className="form-select"
              style={{ width: 'auto', minWidth: '170px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {parcelMessage && <div className="alert alert-success">{parcelMessage}</div>}
      {hubMessage && <div className="alert alert-success">{hubMessage}</div>}

      {activeTab === 'dashboard' && (
        <div className="stats-grid">
          <div className="stat-card pastel-blue">
            <span className="stat-label">Total Parcels</span>
            <span className="stat-value">{parcelsLoading ? '—' : totalParcels}</span>
          </div>
          <div className="stat-card pastel-indigo">
            <span className="stat-label">Booked</span>
            <span className="stat-value">{parcelsLoading ? '—' : bookedCount}</span>
          </div>
          <div className="stat-card pastel-amber">
            <span className="stat-label">In Transit</span>
            <span className="stat-value">{parcelsLoading ? '—' : inTransitCount}</span>
          </div>
          <div className="stat-card pastel-green">
            <span className="stat-label">Delivered</span>
            <span className="stat-value">{parcelsLoading ? '—' : deliveredCount}</span>
          </div>
        </div>
      )}

      <div className="agent-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            Customer Parcels &amp; Status Updates
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            Parcels advance strictly one step forward along:
          </p>
          <div className="flow-steps" style={{ marginBottom: '1rem' }}>
            {DELIVERY_FLOW.map((step, idx) => (
              <React.Fragment key={step}>
                <span className="flow-pill">{step}</span>
                {idx < DELIVERY_FLOW.length - 1 && <span>→</span>}
              </React.Fragment>
            ))}
          </div>

          {parcelsLoading ? (
            <div className="loading-text">Loading customer parcels...</div>
          ) : filteredParcels.length === 0 ? (
            <div className="loading-text">No customer parcels found.</div>
          ) : (
            <div className="hub-list">
              {filteredParcels.map((parcel) => {
                const nextStatus = getNextStatus(parcel.status);
                const badgeColor = STATUS_COLOR_MAP[parcel.status] || '#6b7280';
                return (
                  <div key={parcel._id} className="hub-row">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700 }}>{parcel.trackingId}</span>
                        {parcel.serviceType === 'express' && (
                          <span className="express-tag">EXPRESS</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                        Customer: <strong>{parcel.customerId?.name || 'Customer'}</strong> ({parcel.customerId?.email || 'N/A'})
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                        {parcel.originHubId?.city || 'Hub'} → <strong>{parcel.destinationCity}</strong> · {parcel.weightKg} kg · ₹{parcel.charge}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="status-badge" style={{ backgroundColor: badgeColor }}>
                        {parcel.status}
                      </span>
                      {nextStatus && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                          onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                        >
                          Move to {nextStatus}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {activeTab === 'dashboard' && (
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
        )}
      </div>
    </div>
  );
};

export default AgentPanel;
