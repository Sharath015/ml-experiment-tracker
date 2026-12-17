const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const Experiment = require('./models/Experiment');

// Load environment variables from server/.env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const sampleExperiments = [
  {
    experimentName: 'Churn Prediction Baseline v1',
    modelName: 'LogisticRegression',
    dataset: 'Telco-Customer-Churn-v2',
    hyperparameters: 'C=1.0, penalty=l2, max_iter=500',
    accuracy: 0.794,
    f1Score: 0.761,
    status: 'Baseline',
    notes: 'Initial linear baseline using one-hot encoded categorical features and standard scaling.',
  },
  {
    experimentName: 'Churn Tree Depth Exploration',
    modelName: 'DecisionTree',
    dataset: 'Telco-Customer-Churn-v2',
    hyperparameters: 'max_depth=6, min_samples_split=10, criterion=gini',
    accuracy: 0.812,
    f1Score: 0.785,
    status: 'Archived',
    notes: 'Interpretable single tree; slightly overfits on minority class compared to ensemble runs.',
  },
  {
    experimentName: 'Churn Ensemble Balanced RF',
    modelName: 'RandomForest',
    dataset: 'Telco-Customer-Churn-v2',
    hyperparameters: 'n_estimators=200, max_depth=12, class_weight=balanced',
    accuracy: 0.863,
    f1Score: 0.841,
    status: 'Candidate',
    notes: 'Strong recall improvement after applying balanced class weights and 5-fold CV.',
  },
  {
    experimentName: 'Churn Tuned Gradient Boosting',
    modelName: 'XGBoost',
    dataset: 'Telco-Customer-Churn-v2',
    hyperparameters: 'n_estimators=350, learning_rate=0.05, max_depth=5, subsample=0.85',
    accuracy: 0.892,
    f1Score: 0.876,
    status: 'Production',
    notes: 'Best validation performance across all metrics; promoted to production inference endpoint.',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing experiments so re-running the seed script produces a clean state
    await Experiment.deleteMany({});
    const inserted = await Experiment.insertMany(sampleExperiments);

    console.log(`Seeded ${inserted.length} ML experiments successfully.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
