import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customers-controller.js';

const router = express.Router();

router.get('/', verifyToken, getCustomers);
router.post('/', verifyToken, createCustomer);
router.put('/:id', verifyToken, updateCustomer);
router.delete('/:id', verifyToken, deleteCustomer);

export default router;
