const client = require('prom-client');

// Collect default Node.js process metrics (CPU, memory, event loop lag, etc.)
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'hospital_booking_' });

// Custom application metrics
const httpRequestDuration = new client.Histogram({
  name: 'hospital_booking_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 2, 5]
});

const httpRequestsTotal = new client.Counter({
  name: 'hospital_booking_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const appointmentsBookedTotal = new client.Counter({
  name: 'hospital_booking_appointments_booked_total',
  help: 'Total number of appointments successfully booked',
  labelNames: ['department']
});

const appointmentsCancelledTotal = new client.Counter({
  name: 'hospital_booking_appointments_cancelled_total',
  help: 'Total number of appointments cancelled'
});

const activeUsersGauge = new client.Gauge({
  name: 'hospital_booking_active_sessions',
  help: 'Number of currently active authenticated sessions'
});

// Express middleware to record request duration/count for every route
function metricsMiddleware(req, res, next) {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    const route = req.route ? req.route.path : req.path;
    const labels = { method: req.method, route, status_code: res.statusCode };
    end(labels);
    httpRequestsTotal.inc(labels);
  });
  next();
}

module.exports = {
  client,
  metricsMiddleware,
  appointmentsBookedTotal,
  appointmentsCancelledTotal,
  activeUsersGauge
};
