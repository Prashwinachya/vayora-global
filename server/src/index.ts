import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import { default as helmet } from 'helmet';
import morgan from 'morgan';
import { corsOrigins, env, isProduction, mailConfigured } from './env.js';
import { verifyMailer } from './mailer.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { connectDatabase, disconnectDatabase, prisma } from './prisma.js';
import { authRouter } from './routes/auth.routes.js';
import { adminCategoryRouter, categoryRouter } from './routes/category.routes.js';
import { adminEnquiryRouter, enquiryRouter } from './routes/enquiry.routes.js';
import { adminProductRouter, productRouter } from './routes/product.routes.js';
import { adminSettingsRouter, publicSettingsRouter } from './routes/settings.routes.js';
import { asyncHandler, errorHandler, forbidden, notFoundHandler } from './utils/http.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Compiled output lives in server/dist, so the client build sits two levels up. */
const CLIENT_DIST = path.resolve(HERE, '../../client/dist');

const app = express();

export default app;

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    // The SPA uses inline styles produced by the animation layer; a strict CSP
    // would break it. Other helmet protections stay enabled.
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin) || !isProduction) {
        callback(null, true);
        return;
      }
      callback(null, corsOrigins.includes(origin));
    },
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  }),
);

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', (req, _res, next) => {
  if (isProduction && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin');
    if (!origin || !corsOrigins.includes(origin)) {
      next(forbidden('Request origin is not allowed.'));
      return;
    }
  }
  next();
});

if (!isProduction) {
  app.use(morgan('dev'));
}

app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    let database = 'down';
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = 'up';
    } catch {
      database = 'down';
    }

    res.status(database === 'up' ? 200 : 503).json({
      status: database === 'up' ? 'ok' : 'degraded',
      environment: env.NODE_ENV,
      database,
      mail: mailConfigured ? 'configured' : 'disabled',
      timestamp: new Date().toISOString(),
    });
  }),
);

app.use('/api', apiLimiter);

/* Public API -------------------------------------------------------------- */
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/enquiries', enquiryRouter);
app.use('/api/settings', publicSettingsRouter);

/* Admin API --------------------------------------------------------------- */
app.use('/api/admin/products', adminProductRouter);
app.use('/api/admin/categories', adminCategoryRouter);
app.use('/api/admin/enquiries', adminEnquiryRouter);
app.use('/api/admin/settings', adminSettingsRouter);

/* Static SPA (production build) ------------------------------------------- */
if (existsSync(CLIENT_DIST)) {
  app.use(
    express.static(CLIENT_DIST, {
      maxAge: '1y',
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );

  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.use('/api', notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`\n  VAYORA GLOBAL API  ·  ${env.NODE_ENV}`);
    // eslint-disable-next-line no-console
    console.log(`  → http://localhost:${env.PORT}/api/health`);
    if (existsSync(CLIENT_DIST)) {
      // eslint-disable-next-line no-console
      console.log(`  → serving client build from ${CLIENT_DIST}`);
    }
    if (mailConfigured) {
      void verifyMailer().then((result) => {
        // eslint-disable-next-line no-console
        console.log(
          result.verified
            ? '  → SMTP connection verified'
            : `  → SMTP configured but verification failed: ${result.error}`,
        );
      });
    } else {
      // eslint-disable-next-line no-console
      console.log('  → e-mail delivery disabled (set MAIL_ENABLED=true to enable)');
    }
    // eslint-disable-next-line no-console
    console.log('');
  });

  const shutdown = async (signal: string) => {
    // eslint-disable-next-line no-console
    console.log(`\n[api] ${signal} received — shutting down.`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

if (!process.env.VERCEL) {
  bootstrap().catch((error) => {
    // eslint-disable-next-line no-console
    console.error('[api] failed to start:', error);
    process.exit(1);
  });
}
