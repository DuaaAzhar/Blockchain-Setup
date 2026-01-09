const express = require('express');
const { Blockchain } = require('../src/blockchain');
const createBlockchainRoutes = require('../src/routes/blockchain.routes');

// Mock request/response for testing
function mockRequest(body = {}, params = {}) {
  return { body, params };
}

function mockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('API Routes', () => {
  let blockchain;
  let app;

  beforeEach(() => {
    blockchain = new Blockchain(1);
    app = express();
    app.use(express.json());
    app.use('/api', createBlockchainRoutes(blockchain));
  });

  describe('GET /api/blocks', () => {
    it('should return all blocks', () => {
      const blocks = blockchain.getAllBlocks();

      expect(blocks.length).toBe(1); // Genesis block
      expect(blocks[0].index).toBe(0);
    });

    it('should include count in response', () => {
      blockchain.addBlock('Test');
      const blocks = blockchain.getAllBlocks();

      expect(blocks.length).toBe(2);
    });
  });

  describe('POST /api/blocks', () => {
    it('should add a new block', () => {
      const initialLength = blockchain.chain.length;
      blockchain.addBlock('Test Data');

      expect(blockchain.chain.length).toBe(initialLength + 1);
      expect(blockchain.getLatestBlock().data).toBe('Test Data');
    });
  });

  describe('GET /api/blocks/:identifier', () => {
    it('should get block by index', () => {
      blockchain.addBlock('Block 1');
      const block = blockchain.getBlockByIndex(1);

      expect(block).not.toBeNull();
      expect(block.data).toBe('Block 1');
    });

    it('should get block by hash', () => {
      const newBlock = blockchain.addBlock('Block 1');
      const found = blockchain.getBlockByHash(newBlock.hash);

      expect(found).not.toBeNull();
      expect(found.hash).toBe(newBlock.hash);
    });

    it('should return null for invalid index', () => {
      const block = blockchain.getBlockByIndex(999);
      expect(block).toBeNull();
    });
  });

  describe('GET /api/validate', () => {
    it('should return valid for untampered chain', () => {
      blockchain.addBlock('Block 1');
      const result = blockchain.isChainValid();

      expect(result.isValid).toBe(true);
    });

    it('should detect tampering', () => {
      blockchain.addBlock('Block 1');
      blockchain.chain[1].data = 'Tampered';

      const result = blockchain.isChainValid();
      expect(result.isValid).toBe(false);
    });
  });

  describe('GET /api/stats', () => {
    it('should return blockchain statistics', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const stats = blockchain.getStatistics();

      expect(stats.totalBlocks).toBe(3);
      expect(stats.difficulty).toBe(1);
      expect(stats.isValid).toBe(true);
    });
  });

  describe('GET /api/latest', () => {
    it('should return the latest block', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const latest = blockchain.getLatestBlock();

      expect(latest.index).toBe(2);
      expect(latest.data).toBe('Block 2');
    });
  });
});
