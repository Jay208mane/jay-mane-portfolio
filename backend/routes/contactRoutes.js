import { Router } from 'express';
import { sendContactEmail } from '../controllers/contactController.js';
import { contactRateLimiter } from '../middleware/rateLimiter.js';
import { validateContact } from '../middleware/validateContact.js';

const router = Router();

router.post('/', contactRateLimiter, validateContact, sendContactEmail);

export default router;
