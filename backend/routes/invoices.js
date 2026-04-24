import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { createInvoice } from '../controllers/invoices-controller.js';
import {
  getInvoices,
  getInvoiceById,
  updateInvoice,
  cancelInvoice,
  getDashboardStats
} from '../controllers/invoices-controller.js';

const router = express.Router();

router.get('/', verifyToken, getInvoices);
router.get('/:id', verifyToken, getInvoiceById);
router.post('/', verifyToken, createInvoice);
router.put('/:id', verifyToken, updateInvoice);
router.put('/:id/cancel', verifyToken, cancelInvoice);

// dashboard
router.get('/stats/dashboard', verifyToken, getDashboardStats);

export default router;
