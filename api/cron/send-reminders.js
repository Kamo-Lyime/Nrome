import { authorizeCronRequest } from './auth.js';
import { sendAppointmentReminders } from './appointment-automation.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    if (!authorizeCronRequest(req, res)) {
        return;
    }

    return sendAppointmentReminders(req, res);
}
