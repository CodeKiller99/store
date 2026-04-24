import jwt from 'jsonwebtoken';

const SECRET = 'secret_key';

export const verifyToken = (req, res, next) => {
  const auth = req.headers['authorization'];

  if (!auth) return res.status(401).json('No autorizado');

  const token = auth.split(' ')[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json('Token inválido');
  }
};
