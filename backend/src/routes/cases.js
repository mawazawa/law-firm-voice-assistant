import express from 'express';
const router = express.Router();

// Placeholder for case routes
router.get('/', (req, res) => {
  res.json({ message: 'Cases API endpoint' });
});

export default router;