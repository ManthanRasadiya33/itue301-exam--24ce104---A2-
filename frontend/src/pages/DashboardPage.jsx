import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const DashboardPage = () => {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/parcels/my', { token });
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchParcels();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const data = await apiRequest(`/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? { ...p, ...data.parcel } : p))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to cancel parcel.');
    }
  };

  // Compute live statistics from backend parcels array
  const totalParcels = parcels.length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const cancelledCount = parcels.filter((p) => p.status === 'cancelled').length;
  const recentParcels = parcels.slice(0, 4);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {customer?.name || 'Customer'}</h1>
          <p className="page-subtitle">Manage your parcels and deliveries.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card pastel-blue">
          <span className="stat-label">Total Parcels</span>
          <span className="stat-value">{loading ? '—' : totalParcels}</span>
        </div>
        <div className="stat-card pastel-green">
          <span className="stat-label">Delivered</span>
          <span className="stat-value">{loading ? '—' : deliveredCount}</span>
        </div>
        <div className="stat-card pastel-indigo">
          <span className="stat-label">Booked</span>
          <span className="stat-value">{loading ? '—' : bookedCount}</span>
        </div>
        <div className="stat-card pastel-amber">
          <span className="stat-label">In Transit</span>
          <span className="stat-value">{loading ? '—' : inTransitCount}</span>
        </div>
        <div className="stat-card pastel-slate">
          <span className="stat-label">Cancelled</span>
          <span className="stat-value">{loading ? '—' : cancelledCount}</span>
        </div>
      </div>

      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--navy)' }}>
          Recent Parcels
        </h2>
        <Link to="/my-parcels" className="link-button">
          View all parcels
        </Link>
      </div>

      {loading && <div className="card loading-text">Loading recent parcels...</div>}

      {!loading && !error && recentParcels.length === 0 && (
        <div className="card loading-text">
          You have not booked any parcels yet.{' '}
          <Link to="/book" className="link-button">
            Book your first parcel
          </Link>
        </div>
      )}

      {!loading && !error && recentParcels.length > 0 && (
        <div className="parcel-grid">
          {recentParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
