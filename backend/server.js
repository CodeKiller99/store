import express from 'express';
import productsRoutes from './routes/products.js';
import invoicesRoutes from './routes/invoices.js';
import customersRoutes from './routes/customers.js';
import usersRoutes from './routes/users.js';
import cors from 'cors';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('dist'));

// rutas
app.use('/api/products', productsRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/users', usersRoutes);


app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
