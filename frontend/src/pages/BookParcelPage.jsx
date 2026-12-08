import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const data = await apiRequest('/api/v1/hubs');
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (list.length > 0) {
          setOriginHubId(list[0]._id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load origin hubs.');
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, []);

  // Calculate live estimated charge during rendering (never stored in useState)
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
      });
      setBookedTrackingId(data.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>
          Book a Parcel
        </h1>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Your Tracking ID:{' '}
            <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="originHubId">
              Origin Hub
            </label>
            <select
              id="originHubId"
              className="form-select"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city} - {hub.pincode})
                    {!hub.isOperational ? ' [Not Operational]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="destinationCity">
              Destination City
            </label>
            <input
              id="destinationCity"
              type="text"
              className="form-input"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="weightKg">
              Weight (kg)
            </label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="0.1 to 30 kg"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="serviceType">
              Service Type
            </label>
            <select
              id="serviceType"
              className="form-select"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="estimate-box">
            <span>Estimated charge:</span>
            <span>₹{estimatedCharge !== null ? estimatedCharge : '___'}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || hubsLoading}
          >
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
