/**
 * Global request logger middleware.
 * Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedNs = process.hrtime.bigint() - startTime;
    const responseTimeMs = Number(elapsedNs / 1000000n);
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTimeMs} ms]`);
  });

  next();
};

module.exports = requestLogger;
