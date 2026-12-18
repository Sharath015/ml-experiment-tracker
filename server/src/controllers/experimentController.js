const Experiment = require('../models/Experiment');

/**
 * Escape special regular expression characters in user search input
 * so characters like "." or "+" are treated as plain text.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Get all experiments with optional status filter, text search, and sort
 * @route   GET /api/experiments
 */
const getExperiments = async (req, res, next) => {
  try {
    const { status, search, sort } = req.query;
    const query = {};

    // Filter by status if provided and not set to "All"
    if (status && status !== 'All') {
      query.status = status;
    }

    // Search across experimentName, modelName, and dataset (case-insensitive)
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { experimentName: searchRegex },
        { modelName: searchRegex },
        { dataset: searchRegex },
      ];
    }

    // Sort by the requested field, defaulting to newest first
    const SORT_OPTIONS = {
      newest: { createdAt: -1 },
      accuracy_desc: { accuracy: -1 },
      f1_desc: { f1Score: -1 },
    };
    const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
    const experiments = await Experiment.find(query).sort(sortOption);
    res.json(experiments);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get summary metrics across all stored experiments
 * @route   GET /api/experiments/summary
 */
const getExperimentsSummary = async (req, res, next) => {
  try {
    const [stats] = await Experiment.aggregate([
      {
        $group: {
          _id: null,
          totalExperiments: { $sum: 1 },
          productionCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Production'] }, 1, 0] },
          },
          bestAccuracy: { $max: '$accuracy' },
          averageAccuracy: { $avg: '$accuracy' },
        },
      },
    ]);

    if (!stats) {
      return res.json({
        totalExperiments: 0,
        productionCount: 0,
        bestAccuracy: 0,
        averageAccuracy: 0,
      });
    }

    res.json({
      totalExperiments: stats.totalExperiments,
      productionCount: stats.productionCount,
      bestAccuracy: Number(stats.bestAccuracy.toFixed(4)),
      averageAccuracy: Number(stats.averageAccuracy.toFixed(4)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single experiment by its MongoDB ID
 * @route   GET /api/experiments/:id
 */
const getExperimentById = async (req, res, next) => {
  try {
    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }

    res.json(experiment);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new ML experiment record
 * @route   POST /api/experiments
 */
const createExperiment = async (req, res, next) => {
  try {
    const {
      experimentName,
      modelName,
      dataset,
      hyperparameters,
      accuracy,
      f1Score,
      status,
      notes,
    } = req.body;

    // Build payload cleanly so empty optional values fall back to schema defaults
    const payload = {
      experimentName,
      modelName,
      dataset,
      accuracy,
      f1Score: f1Score === '' || f1Score === undefined ? null : f1Score,
      notes,
    };

    if (hyperparameters !== undefined && String(hyperparameters).trim() !== '') {
      payload.hyperparameters = hyperparameters;
    }

    if (status !== undefined && status !== '') {
      payload.status = status;
    }

    const experiment = await Experiment.create(payload);
    res.status(201).json(experiment);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing experiment (fields and/or status)
 * @route   PATCH /api/experiments/:id
 */
const updateExperiment = async (req, res, next) => {
  try {
    const allowedFields = [
      'experimentName',
      'modelName',
      'dataset',
      'hyperparameters',
      'accuracy',
      'f1Score',
      'status',
      'notes',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'f1Score' && req.body[field] === '') {
          updates.f1Score = null;
        } else if (field === 'hyperparameters' && String(req.body[field]).trim() === '') {
          updates.hyperparameters = 'Default parameters';
        } else {
          updates[field] = req.body[field];
        }
      }
    }

    const updatedExperiment = await Experiment.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true, // Return the modified document instead of the original
        runValidators: true, // Enforce schema validation rules on updates
      }
    );

    if (!updatedExperiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }

    res.json(updatedExperiment);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an experiment by ID
 * @route   DELETE /api/experiments/:id
 */
const deleteExperiment = async (req, res, next) => {
  try {
    const deletedExperiment = await Experiment.findByIdAndDelete(req.params.id);

    if (!deletedExperiment) {
      return res.status(404).json({ message: 'Experiment not found' });
    }

    res.json({
      message: 'Experiment deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExperiments,
  getExperimentsSummary,
  getExperimentById,
  createExperiment,
  updateExperiment,
  deleteExperiment,
};
