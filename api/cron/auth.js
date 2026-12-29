export function authorizeCronRequest(req, res) {
    const secret = process.env.CRON_SECRET;

    if (!secret) {
        console.error('CRON_SECRET environment variable is not configured');
        res.status(500).json({ error: 'Cron authentication is not configured' });
        return false;
    }

    if (req.headers.authorization !== `Bearer ${secret}`) {
        res.status(401).json({ error: 'Unauthorized' });
        return false;
    }

    return true;
}
