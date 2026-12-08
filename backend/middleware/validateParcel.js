/**
 * Validates POST /api/v1/parcels request body before any database operation.
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Destination city must not be empty.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    Number.isNaN(parsedWeight) ||
    !Number.isFinite(parsedWeight)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Weight (weightKg) must be a valid number.',
    });
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({
      success: false,
      message: 'Service type must be either "standard" or "express".',
    });
  }

  return next();
};

module.exports = validateParcel;
