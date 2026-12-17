const express = require('express');
const {
  getExperiments,
  getExperimentsSummary,
  getExperimentById,
  createExperiment,
  updateExperiment,
  deleteExperiment,
} = require('../controllers/experimentController');

const router = express.Router();

// Collection & summary routes (register /summary before /:id)
router.get('/', getExperiments);
router.get('/summary', getExperimentsSummary);
router.post('/', createExperiment);

// Single-document routes
router.get('/:id', getExperimentById);
router.patch('/:id', updateExperiment);
router.delete('/:id', deleteExperiment);

module.exports = router;
