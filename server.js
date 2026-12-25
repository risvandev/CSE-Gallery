import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env natively with Node.js
try {
    if (fs.existsSync(path.join(__dirname, '.env'))) {
        process.loadEnvFile(path.join(__dirname, '.env'));
        console.log('✓ Loaded environment variables from .env');
    }
} catch (err) {
    console.warn('Notice: Could not load .env file directly, relying on system environment variables:', err.message);
}

const PORT = process.env.PORT || 5500;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Without a local .env, use the live site's public browser config (no secrets in it).
// Note: uploads and deletes made locally then affect the real gallery.
const LIVE_CONFIG_URL = 'https://csegallery.vercel.app/api/config';
let liveConfig = null;

async function getLiveConfig() {
    if (!liveConfig) {
        const response = await fetch(LIVE_CONFIG_URL, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        liveConfig = await response.json();
    }
    return liveConfig;
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    let pathname = parsedUrl.pathname;

    // 1. Dynamic Environment API Endpoint
    if (pathname === '/api/config') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
        let config = {
            url: process.env.SUPABASE_URL || '',
            publishableKey: key,
            anonKey: key, // Backward-compatibility
            storageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'class-moments',
            productionDomain: process.env.PRODUCTION_DOMAIN || 'https://csegallery.vercel.app'
        };
        if (!config.url) {
            try {
                config = await getLiveConfig();
            } catch (err) {
                console.warn('Could not load config from the live site:', err.message);
            }
        }
        res.writeHead(200);
        res.end(JSON.stringify(config));
        return;
    }

    // 2. Clean URLs: redirect direct .html requests to clean paths (e.g. /about.html -> /about)
    if (pathname.endsWith('.html') && pathname !== '/index.html') {
        const cleanPath = pathname.slice(0, -5);
        res.writeHead(301, { 'Location': cleanPath });
        res.end();
        return;
    }

    // Static File Serving (Clean URLs support)
    if (pathname === '/' || pathname === '') {
        pathname = '/index.html';
    } else if (!path.extname(pathname)) {
        if (fs.existsSync(path.join(__dirname, pathname + '.html'))) {
            pathname += '.html';
        }
    }

    const filePath = path.join(__dirname, pathname);

    // Only serve the site itself: never dotfiles (.env, .git), server code or package files
    const BLOCKED = /(^|\/)\.|^\/(server\.js|package(-lock)?\.json|vercel\.json|supabase-schema\.sql|README\.md|node_modules|api)(\/|$)/i;
    if (BLOCKED.test(pathname)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
    }

    // Prevent directory traversal attacks
    if (!filePath.startsWith(__dirname + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const headers = { 'Content-Type': contentType };

        if (pathname.startsWith('/assets/') && ext !== '.css') {
            headers['Cache-Control'] = 'public, max-age=86400, stale-while-revalidate=604800';
        }

        res.writeHead(200, headers);
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`  Class Moments Gallery Server Running`);
    console.log(`  Local URL:   http://localhost:${PORT}`);
    console.log(`  Production:  ${process.env.PRODUCTION_DOMAIN || 'https://csegallery.vercel.app'}`);
    console.log(`  Environment: ${process.env.SUPABASE_URL ? '.env / system variables' : 'live site config (uploads go to the REAL gallery)'}`);
    console.log(`======================================================\n`);
});

