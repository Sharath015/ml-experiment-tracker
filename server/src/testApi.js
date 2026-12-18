const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = 5000;

// Test endpoint
const API_BASE = 'http://localhost:5000/api';

async function testApi() {
  console.log('Testing GET /api/health...');
  let response = await fetch(`${API_BASE}/health`);
  console.log('Health response:', await response.json());
  
  console.log('\nTesting POST /api/experiments...');
  const experimentData = {
    experimentName: 'Test Experiment',
    modelName: 'Test Model',
    dataset: 'Test Dataset',
    hyperparameters: 'test params',
    accuracy: 0.892,
    f1Score: 0.85,
    status: 'Production',
    notes: 'Test experiment for API validation'
  };
  
  response = await fetch(`${API_BASE}/experiments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(experimentData)
  });
  
  const createResult = await response.json();
  console.log('Create result:', createResult);
  const experimentId = createResult._id;
  
  console.log('\nTesting GET /api/experiments/:id...');
  response = await fetch(`${API_BASE}/experiments/${experimentId}`);
  const experimentDataResult = await response.json();
  console.log('Get result:', experimentDataResult);
  
  console.log('\nTesting PATCH /api/experiments/:id...');
  const updateData = { accuracy: 0.900 };
  response = await fetch(`${API_BASE}/experiments/${experimentId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updateData)
  });
  const updateResult = await response.json();
  console.log('Update result:', updateResult);
  
  console.log('\nTesting DELETE /api/experiments/:id...');
  response = await fetch(`${API_BASE}/experiments/${experimentId}`, {
    method: 'DELETE'
  });
  const deleteResult = await response.json();
  console.log('Delete result:', deleteResult);
  
  console.log('\nTesting invalid accuracy (1.5) validation...');
  const invalidData = {
    experimentName: 'Invalid Accuracy Test',
    modelName: 'Test Model',
    dataset: 'Test Dataset',
    hyperparameters: 'test params',
    accuracy: 1.5,
    f1Score: 0.5,
    status: 'Production',
    notes: 'Test for 400 validation'
  };
  
  response = await fetch(`${API_BASE}/experiments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invalidData)
  });
  
  const validationResult = await response.json();
  console.log('400 validation result:', validationResult);
  
  // Clean up test record if created
  if (experimentId) {
    console.log('\nCleaning up test record...');
    await fetch(`${API_BASE}/experiments/${experimentId}`, {
      method: 'DELETE'
    });
    console.log('Cleanup complete');
  }
}

testApi().catch(console.error);