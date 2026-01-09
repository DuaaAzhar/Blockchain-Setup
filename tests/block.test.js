const Block = require('../src/blockchain/Block');

describe('Block', () => {
  describe('constructor', () => {
    it('should create a block with correct properties', () => {
      const block = new Block(1, 'Test Data', 'prev-hash');

      expect(block.index).toBe(1);
      expect(block.data).toBe('Test Data');
      expect(block.previousHash).toBe('prev-hash');
      expect(block.nonce).toBe(0);
      expect(typeof block.timestamp).toBe('number');
      expect(typeof block.hash).toBe('string');
    });

    it('should create a block with default previousHash', () => {
      const block = new Block(0, 'Genesis');

      expect(block.previousHash).toBe('');
    });

    it('should calculate hash on creation', () => {
      const block = new Block(1, 'Test', 'prev');

      expect(block.hash).toBeDefined();
      expect(block.hash.length).toBe(64); // SHA-256 produces 64 hex characters
    });
  });

  describe('calculateHash', () => {
    it('should produce consistent hash for same data', () => {
      const block = new Block(1, 'Test', 'prev');
      const hash1 = block.calculateHash();
      const hash2 = block.calculateHash();

      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different data', () => {
      const block1 = new Block(1, 'Data1', 'prev');
      const block2 = new Block(1, 'Data2', 'prev');

      // Force same timestamp for fair comparison
      block2.timestamp = block1.timestamp;

      expect(block1.calculateHash()).not.toBe(block2.calculateHash());
    });

    it('should include nonce in hash calculation', () => {
      const block = new Block(1, 'Test', 'prev');
      const hash1 = block.calculateHash();

      block.nonce = 100;
      const hash2 = block.calculateHash();

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('mineBlock', () => {
    it('should mine block with difficulty 1', () => {
      const block = new Block(1, 'Test', 'prev');
      block.mineBlock(1);

      expect(block.hash.startsWith('0')).toBe(true);
    });

    it('should mine block with difficulty 2', () => {
      const block = new Block(1, 'Test', 'prev');
      block.mineBlock(2);

      expect(block.hash.startsWith('00')).toBe(true);
    });

    it('should increase nonce during mining', () => {
      const block = new Block(1, 'Test', 'prev');
      block.mineBlock(2);

      expect(block.nonce).toBeGreaterThan(0);
    });
  });

  describe('toJSON', () => {
    it('should return block as plain object', () => {
      const block = new Block(1, 'Test Data', 'prev-hash');
      const json = block.toJSON();

      expect(json).toEqual({
        index: 1,
        timestamp: block.timestamp,
        data: 'Test Data',
        previousHash: 'prev-hash',
        hash: block.hash,
        nonce: 0
      });
    });

    it('should handle object data', () => {
      const data = { message: 'Hello', value: 42 };
      const block = new Block(1, data, 'prev');
      const json = block.toJSON();

      expect(json.data).toEqual(data);
    });
  });
});
