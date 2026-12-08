const parcelEvents = require('../events/parcelEvents');

/**
 * Simulated asynchronous SMS notification listener for parcel-booked events.
 * Registered once at server startup.
 */
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
  try {
    const startTime = new Date().toISOString();
    console.log(
      `[NOTIFY] start [${startTime}] Sending SMS for parcel ${trackingId} to ${customerEmail} (Destination: ${destinationCity})`
    );

    setTimeout(() => {
      try {
        const doneTime = new Date().toISOString();
        console.log(
          `[NOTIFY] done [${doneTime}] SMS notification sent for parcel ${trackingId} (${customerEmail})`
        );
      } catch (innerErr) {
        console.error('[NOTIFY] error during delayed notification:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error in parcel-booked listener:', err.message);
  }
});
