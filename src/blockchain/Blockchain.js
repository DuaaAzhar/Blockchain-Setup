const Block = require('./Block');

/**
 * Blockchain class manages the chain of blocks
 */
class Blockchain {
  /**
   * Create a new blockchain
   * @param {number} difficulty - Mining difficulty (number of leading zeros)
   */
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
  }

  /**
   * Create the first block in the chain (genesis block)
   * @returns {Block} The genesis block
   */
  createGenesisBlock() {
    const genesisBlock = new Block(0, 'Genesis Block', '0');
    return genesisBlock;
  }

  /**
   * Get the latest block in the chain
   * @returns {Block} The most recent block
   */
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Add a new block to the chain with mining
   * @param {string} data - Data to store in the new block
   * @returns {Block} The newly added block
   */
  addBlock(data) {
    const previousBlock = this.getLatestBlock();
    const newBlock = new Block(
      previousBlock.index + 1,
      data,
      previousBlock.hash
    );

    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);

    return newBlock;
  }

  /**
   * Get a specific block by its index
   * @param {number} index - The index of the block to retrieve
   * @returns {Block|null} The block at the specified index, or null if not found
   */
  getBlockByIndex(index) {
    if (index < 0 || index >= this.chain.length) {
      return null;
    }
    return this.chain[index];
  }

  /**
   * Get a specific block by its hash
   * @param {string} hash - The hash of the block to retrieve
   * @returns {Block|null} The block with the specified hash, or null if not found
   */
  getBlockByHash(hash) {
    return this.chain.find(block => block.hash === hash) || null;
  }

  /**
   * Validate the integrity of the blockchain
   * @returns {Object} Validation result with isValid flag and any errors
   */
  isChainValid() {
    const errors = [];

    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Check if current block's hash is correct
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        errors.push({
          blockIndex: i,
          error: 'Block hash is invalid',
          expected: currentBlock.calculateHash(),
          actual: currentBlock.hash
        });
      }

      // Check if block links to previous block correctly
      if (currentBlock.previousHash !== previousBlock.hash) {
        errors.push({
          blockIndex: i,
          error: 'Previous hash link is broken',
          expected: previousBlock.hash,
          actual: currentBlock.previousHash
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
      blocksChecked: this.chain.length
    };
  }

  /**
   * Get statistics about the blockchain
   * @returns {Object} Chain statistics
   */
  getStatistics() {
    const now = Date.now();
    const genesisTime = this.chain[0].timestamp;

    return {
      totalBlocks: this.chain.length,
      difficulty: this.difficulty,
      chainAge: now - genesisTime,
      latestBlockHash: this.getLatestBlock().hash,
      genesisBlockHash: this.chain[0].hash,
      isValid: this.isChainValid().isValid
    };
  }

  /**
   * Get all blocks in the chain
   * @returns {Array} Array of all blocks
   */
  getAllBlocks() {
    return this.chain;
  }
}

module.exports = Blockchain;
