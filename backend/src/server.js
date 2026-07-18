require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

const sequelize = require('./config/database');
const logger = require('./config/logger');
const errorHandler = require('./middleware/errorHandler');
const { client, metricsMiddleware } = require('./config/metrics');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));
app.use(metricsMiddleware);

// Health check for Kubernetes liveness/readiness probes
app.get('/health', (req, res) => res.status(200).json({ status: 'ok', service: 'hospital-booking-api' }));
app.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'ready' });
  } catch (err) {
    res.status(503).json({ status: 'not ready', error: err.message });
  }
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// Swagger / OpenAPI docs
try {
  const swaggerDoc = YAML.load(path.join(__dirname, '../../docs/api/openapi.yaml'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
} catch (e) {
  logger.warn('OpenAPI spec not found, skipping /api-docs mount');
}

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');
    if (process.env.NODE_ENV !== 'test') {
      await sequelize.sync();
    }
    app.listen(PORT, () => logger.info(`Hospital Booking API listening on port ${PORT}`));
  } catch (err) {
    logger.error('Unable to start server: ' + err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = app;
