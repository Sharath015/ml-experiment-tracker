const mongoose = require('mongoose');

// Allowed lifecycle statuses for an ML experiment/model run
const EXPERIMENT_STATUSES = ['Baseline', 'Candidate', 'Production', 'Archived'];

const experimentSchema = new mongoose.Schema(
  {
    experimentName: {
      type: String,
      required: [true, 'Experiment name is required'],
      trim: true,
      maxlength: [100, 'Experiment name cannot exceed 100 characters'],
    },
    modelName: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
    },
    dataset: {
      type: String,
      required: [true, 'Dataset name is required'],
      trim: true,
    },
    hyperparameters: {
      type: String,
      trim: true,
      default: 'Default parameters',
    },
    accuracy: {
      type: Number,
      required: [true, 'Accuracy is required'],
      min: [0, 'Accuracy must be between 0 and 1'],
      max: [1, 'Accuracy must be between 0 and 1'],
    },
    f1Score: {
      type: Number,
      default: null,
      min: [0, 'F1 score must be between 0 and 1'],
      max: [1, 'F1 score must be between 0 and 1'],
    },
    status: {
      type: String,
      enum: {
        values: EXPERIMENT_STATUSES,
        message: 'Status must be Baseline, Candidate, Production, or Archived',
      },
      default: 'Baseline',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

const Experiment = mongoose.model('Experiment', experimentSchema);

module.exports = Experiment;
