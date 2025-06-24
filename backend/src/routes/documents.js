import express from 'express';
const router = express.Router();

// Placeholder for document routes
router.get('/', (req, res) => {
  res.json({ message: 'Documents API endpoint' });
});

export default router;