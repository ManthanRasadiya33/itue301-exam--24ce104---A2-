import React from 'react';

const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <div className="card parcel-card">
      <div>
        <div className="parcel-card-top">
          <span className="tracking-id">{trackingId}</span>
          <div className="badge-group">
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
            <span className="status-badge" style={{ backgroundColor: badgeColor }}>
              {status}
            </span>
          </div>
        </div>

        <div className="parcel-details" style={{ marginTop: '0.85rem' }}>
          <div>
            <span className="detail-label">Destination</span>
            <span className="detail-value">{destinationCity}</span>
          </div>
          <div>
            <span className="detail-label">Weight</span>
            <span className="detail-value">{weightKg} kg</span>
          </div>
          <div>
            <span className="detail-label">Service</span>
            <span className="detail-value" style={{ textTransform: 'capitalize' }}>
              {serviceType}
            </span>
          </div>
          <div>
            <span className="detail-label">Charge</span>
            <span className="detail-value">₹{charge}</span>
          </div>
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default ParcelCard;
