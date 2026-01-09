const express = require('express');
const cors = require('cors');
const { Blockchain } = require('./blockchain');
const createBlockchainRoutes = require('./routes/blockchain.routes');

// Configuration
const PORT = process.env.PORT || 3000;
const DIFFICULTY = process.env.DIFFICULTY || 2;

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize blockchain
const blockchain = new Blockchain(parseInt(DIFFICULTY, 10));

// Welcome route
app.get('/', (req, res) => {
  res.json({
    name: 'Blockchain API',
    version: '1.0.0',
    description: 'A basic blockchain system with web API',
    endpoints: {
      'GET /': 'This welcome message',
      'GET /api/blocks': 'Get all blocks in the chain',
      'POST /api/blocks': 'Add a new block (requires { data: "..." } in body)',
      'GET /api/blocks/:id': 'Get block by index or hash',
      'GET /api/latest': 'Get the latest block',
      'GET /api/validate': 'Validate the blockchain',
      'GET /api/stats': 'Get blockchain statistics'
    }
  });
});

// API routes
app.use('/api', createBlockchainRoutes(blockchain));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Blockchain API running on port ${PORT}`);
  console.log(`Difficulty level: ${DIFFICULTY}`);
  console.log(`Genesis block created with hash: ${blockchain.getLatestBlock().hash}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/`);
  console.log(`  GET  http://localhost:${PORT}/api/blocks`);
  console.log(`  POST http://localhost:${PORT}/api/blocks`);
  console.log(`  GET  http://localhost:${PORT}/api/blocks/:id`);
  console.log(`  GET  http://localhost:${PORT}/api/latest`);
  console.log(`  GET  http://localhost:${PORT}/api/validate`);
  console.log(`  GET  http://localhost:${PORT}/api/stats`);
});

module.exports = app;
