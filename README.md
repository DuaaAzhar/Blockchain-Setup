# Blockchain API

A basic blockchain system with a web API built using Node.js and Express.

## Features

- **Block Structure**: Each block contains index, timestamp, data, previous hash, current hash, and nonce
- **Mining**: Proof-of-work mining with configurable difficulty
- **Chain Validation**: Verify blockchain integrity
- **REST API**: Full CRUD operations for blocks

## Project Structure

```
BlockchainSetup/
├── src/
│   ├── blockchain/
│   │   ├── Block.js        # Block class
│   │   ├── Blockchain.js   # Blockchain manager
│   │   └── index.js        # Module exports
│   ├── routes/
│   │   └── blockchain.routes.js  # API endpoints
│   └── index.js            # Express server
├── tests/
│   ├── block.test.js       # Block tests
│   ├── blockchain.test.js  # Blockchain tests
│   └── api.test.js         # API tests
├── package.json
└── README.md
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd BlockchainSetup
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `DIFFICULTY` | Mining difficulty (number of leading zeros) | 2 |

Example:
```bash
PORT=4000 DIFFICULTY=3 npm start
```

## API Endpoints

### Get Welcome Info
```
GET /
```
Returns API information and available endpoints.

### Get All Blocks
```
GET /api/blocks
```
Returns all blocks in the chain.

**Response:**
```json
{
  "success": true,
  "count": 2,
  "blocks": [...]
}
```

### Add New Block
```
POST /api/blocks
Content-Type: application/json

{
  "data": "Your data here"
}
```
Mines and adds a new block to the chain.

**Response:**
```json
{
  "success": true,
  "message": "Block mined and added successfully",
  "miningTime": "45ms",
  "block": {...}
}
```

### Get Block by Index or Hash
```
GET /api/blocks/:identifier
```
Get a specific block by its index (number) or hash (string).

**Examples:**
```
GET /api/blocks/0          # Get genesis block
GET /api/blocks/1          # Get block at index 1
GET /api/blocks/abc123...  # Get block by hash
```

### Get Latest Block
```
GET /api/latest
```
Returns the most recent block in the chain.

### Validate Chain
```
GET /api/validate
```
Checks the integrity of the entire blockchain.

**Response:**
```json
{
  "success": true,
  "validation": {
    "isValid": true,
    "blocksChecked": 5,
    "errors": []
  }
}
```

### Get Statistics
```
GET /api/stats
```
Returns blockchain statistics.

**Response:**
```json
{
  "success": true,
  "statistics": {
    "totalBlocks": 5,
    "difficulty": 2,
    "chainAgeMs": 120000,
    "chainAgeReadable": "2m 0s",
    "latestBlockHash": "00abc...",
    "genesisBlockHash": "00xyz...",
    "isValid": true
  }
}
```

## Testing

Run all tests:
```bash
npm test
```

Run tests with coverage report:
```bash
npm test -- --coverage
```

## Block Structure

Each block contains:

| Field | Description |
|-------|-------------|
| `index` | Position in the chain (0 = genesis) |
| `timestamp` | Unix timestamp of creation |
| `data` | Stored information (string or object) |
| `previousHash` | Hash of the previous block |
| `hash` | SHA-256 hash of this block |
| `nonce` | Number used in proof-of-work mining |

## How Mining Works

1. A new block is created with the provided data
2. The block's hash is calculated
3. If the hash doesn't start with the required number of zeros (difficulty), increment nonce and recalculate
4. Repeat until a valid hash is found
5. Add the block to the chain

Higher difficulty = more zeros required = more time to mine.

## Example Usage with cURL

```bash
# Get all blocks
curl http://localhost:3000/api/blocks

# Add a new block
curl -X POST http://localhost:3000/api/blocks \
  -H "Content-Type: application/json" \
  -d '{"data": "Hello Blockchain!"}'

# Get block by index
curl http://localhost:3000/api/blocks/1

# Validate chain
curl http://localhost:3000/api/validate

# Get statistics
curl http://localhost:3000/api/stats
```

## License

MIT
