const Blockchain = require('../src/blockchain/Blockchain');
const Block = require('../src/blockchain/Block');

describe('Blockchain', () => {
  let blockchain;

  beforeEach(() => {
    blockchain = new Blockchain(1); // Low difficulty for faster tests
  });

  describe('constructor', () => {
    it('should create blockchain with genesis block', () => {
      expect(blockchain.chain.length).toBe(1);
      expect(blockchain.chain[0].index).toBe(0);
    });

    it('should set default difficulty to 2', () => {
      const defaultBlockchain = new Blockchain();
      expect(defaultBlockchain.difficulty).toBe(2);
    });

    it('should accept custom difficulty', () => {
      const customBlockchain = new Blockchain(3);
      expect(customBlockchain.difficulty).toBe(3);
    });
  });

  describe('createGenesisBlock', () => {
    it('should create genesis block with correct properties', () => {
      const genesis = blockchain.chain[0];

      expect(genesis.index).toBe(0);
      expect(genesis.data).toBe('Genesis Block');
      expect(genesis.previousHash).toBe('0');
    });
  });

  describe('getLatestBlock', () => {
    it('should return genesis block when chain has only one block', () => {
      const latest = blockchain.getLatestBlock();
      expect(latest.index).toBe(0);
    });

    it('should return the most recent block', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const latest = blockchain.getLatestBlock();
      expect(latest.index).toBe(2);
      expect(latest.data).toBe('Block 2');
    });
  });

  describe('addBlock', () => {
    it('should add a new block to the chain', () => {
      const newBlock = blockchain.addBlock('Test Data');

      expect(blockchain.chain.length).toBe(2);
      expect(newBlock.data).toBe('Test Data');
    });

    it('should link new block to previous block', () => {
      const previousHash = blockchain.getLatestBlock().hash;
      const newBlock = blockchain.addBlock('Test');

      expect(newBlock.previousHash).toBe(previousHash);
    });

    it('should mine the new block', () => {
      const newBlock = blockchain.addBlock('Test');

      expect(newBlock.hash.startsWith('0')).toBe(true);
    });

    it('should increment index correctly', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');
      blockchain.addBlock('Block 3');

      expect(blockchain.chain[1].index).toBe(1);
      expect(blockchain.chain[2].index).toBe(2);
      expect(blockchain.chain[3].index).toBe(3);
    });
  });

  describe('getBlockByIndex', () => {
    beforeEach(() => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');
    });

    it('should return block at specified index', () => {
      const block = blockchain.getBlockByIndex(1);
      expect(block.data).toBe('Block 1');
    });

    it('should return null for negative index', () => {
      const block = blockchain.getBlockByIndex(-1);
      expect(block).toBeNull();
    });

    it('should return null for out-of-range index', () => {
      const block = blockchain.getBlockByIndex(100);
      expect(block).toBeNull();
    });

    it('should return genesis block for index 0', () => {
      const block = blockchain.getBlockByIndex(0);
      expect(block.data).toBe('Genesis Block');
    });
  });

  describe('getBlockByHash', () => {
    let block1;

    beforeEach(() => {
      block1 = blockchain.addBlock('Block 1');
    });

    it('should return block with matching hash', () => {
      const found = blockchain.getBlockByHash(block1.hash);
      expect(found).toBe(block1);
    });

    it('should return null for non-existent hash', () => {
      const found = blockchain.getBlockByHash('non-existent-hash');
      expect(found).toBeNull();
    });
  });

  describe('isChainValid', () => {
    it('should return valid for a new blockchain', () => {
      const result = blockchain.isChainValid();

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return valid after adding blocks', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const result = blockchain.isChainValid();
      expect(result.isValid).toBe(true);
    });

    it('should detect tampered block data', () => {
      blockchain.addBlock('Block 1');

      // Tamper with data
      blockchain.chain[1].data = 'Tampered Data';

      const result = blockchain.isChainValid();
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect broken hash chain', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      // Break the chain
      blockchain.chain[2].previousHash = 'broken-link';

      const result = blockchain.isChainValid();
      expect(result.isValid).toBe(false);
    });

    it('should return blocks checked count', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const result = blockchain.isChainValid();
      expect(result.blocksChecked).toBe(3);
    });
  });

  describe('getStatistics', () => {
    it('should return correct total blocks', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const stats = blockchain.getStatistics();
      expect(stats.totalBlocks).toBe(3);
    });

    it('should return difficulty', () => {
      const stats = blockchain.getStatistics();
      expect(stats.difficulty).toBe(1);
    });

    it('should return chain age', () => {
      const stats = blockchain.getStatistics();
      expect(typeof stats.chainAge).toBe('number');
      expect(stats.chainAge).toBeGreaterThanOrEqual(0);
    });

    it('should return hash information', () => {
      const stats = blockchain.getStatistics();
      expect(stats.latestBlockHash).toBeDefined();
      expect(stats.genesisBlockHash).toBeDefined();
    });

    it('should return validity status', () => {
      const stats = blockchain.getStatistics();
      expect(stats.isValid).toBe(true);
    });
  });

  describe('getAllBlocks', () => {
    it('should return all blocks in the chain', () => {
      blockchain.addBlock('Block 1');
      blockchain.addBlock('Block 2');

      const blocks = blockchain.getAllBlocks();
      expect(blocks.length).toBe(3);
      expect(blocks[0].data).toBe('Genesis Block');
      expect(blocks[1].data).toBe('Block 1');
      expect(blocks[2].data).toBe('Block 2');
    });
  });
});
