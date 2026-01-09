const crypto = require('crypto');

/**
 * Block class represents a single block in the blockchain
 */
class Block {
  /**
   * Create a new block
   * @param {number} index - Position in the chain
   * @param {string} data - Information/data stored in the block
   * @param {string} previousHash - Hash of the previous block
   */
  constructor(index, data, previousHash = '') {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  /**
   * Calculate the SHA-256 hash of the block
   * @returns {string} The calculated hash
   */
  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.index +
          this.timestamp +
          JSON.stringify(this.data) +
          this.previousHash +
          this.nonce
      )
      .digest('hex');
  }

  /**
   * Mine the block by finding a hash that starts with the required number of zeros
   * @param {number} difficulty - Number of leading zeros required in the hash
   */
  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0');

    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  /**
   * Convert block to plain object for API responses
   * @returns {Object} Block data as plain object
   */
  toJSON() {
    return {
      index: this.index,
      timestamp: this.timestamp,
      data: this.data,
      previousHash: this.previousHash,
      hash: this.hash,
      nonce: this.nonce
    };
  }
}

module.exports = Block;
