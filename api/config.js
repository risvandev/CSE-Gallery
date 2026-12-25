// Serverless function for Vercel / Netlify / Cloudflare
// Serves environment configuration to the frontend dynamically

export default function handler(req, res) {
    res.setHeader('Content-Type', 'application/json');
    // Public values that only change on redeploy, which also clears Vercel's edge cache
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400');

    const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';

    const config = {
        url: process.env.SUPABASE_URL || '',
        publishableKey: key,
        anonKey: key, // Backward-compatibility
        storageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'class-moments',
        productionDomain: process.env.PRODUCTION_DOMAIN || 'https://csegallery.vercel.app'
    };

    res.status(200).json(config);
}
