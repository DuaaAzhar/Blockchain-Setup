const express = require('express');
const router = express.Router();

/**
 * Create blockchain routes
 * @param {Blockchain} blockchain - The blockchain instance
 * @returns {Router} Express router with blockchain endpoints
 */
function createBlockchainRoutes(blockchain) {
  /**
   * GET /api/blocks
   * Get all blocks in the chain
   */
  router.get('/blocks', (req, res) => {
    try {
      const blocks = blockchain.getAllBlocks();
      res.json({
        success: true,
        count: blocks.length,
        blocks: blocks.map(block => block.toJSON())
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  /**
   * POST /api/blocks
   * Add a new block to the chain
   */
  router.post('/blocks', (req, res) => {
    try {
      const { data } = req.body;

      if (!data) {
        return res.status(400).json({
          success: false,
          error: 'Data is required to create a new block'
        });
      }

      const startTime = Date.now();
      const newBlock = blockchain.addBlock(data);
      const miningTime = Date.now() - startTime;

      res.status(201).json({
        success: true,
        message: 'Block mined and added successfully',
        miningTime: `${miningTime}ms`,
        block: newBlock.toJSON()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  /**
   * GET /api/blocks/:identifier
   * Get a specific block by index or hash
   */
  router.get('/blocks/:identifier', (req, res) => {
    try {
      const { identifier } = req.params;
      let block = null;

      // Check if identifier is a number (index) or string (hash)
      if (/^\d+$/.test(identifier)) {
        const index = parseInt(identifier, 10);
        block = blockchain.getBlockByIndex(index);
      } else {
        block = blockchain.getBlockByHash(identifier);
      }

      if (!block) {
        return res.status(404).json({
          success: false,
          error: 'Block not found'
        });
      }

      res.json({
        success: true,
        block: block.toJSON()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  /**
   * GET /api/validate
   * Validate the blockchain integrity
   */
  router.get('/validate', (req, res) => {
    try {
      const validation = blockchain.isChainValid();

      res.json({
        success: true,
        validation: {
          isValid: validation.isValid,
          blocksChecked: validation.blocksChecked,
          errors: validation.errors
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  /**
   * GET /api/stats
   * Get blockchain statistics
   */
  router.get('/stats', (req, res) => {
    try {
      const stats = blockchain.getStatistics();

      res.json({
        success: true,
        statistics: {
          totalBlocks: stats.totalBlocks,
          difficulty: stats.difficulty,
          chainAgeMs: stats.chainAge,
          chainAgeReadable: formatDuration(stats.chainAge),
          latestBlockHash: stats.latestBlockHash,
          genesisBlockHash: stats.genesisBlockHash,
          isValid: stats.isValid
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  /**
   * GET /api/latest
   * Get the latest block
   */
  router.get('/latest', (req, res) => {
    try {
      const latestBlock = blockchain.getLatestBlock();

      res.json({
        success: true,
        block: latestBlock.toJSON()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  return router;
}

/**
 * Format duration in milliseconds to human readable string
 * @param {number} ms - Duration in milliseconds
 * @returns {string} Formatted duration
 */
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h ${minutes % 60}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

module.exports = createBlockchainRoutes;
