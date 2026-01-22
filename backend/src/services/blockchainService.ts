import crypto from 'crypto';
import { IBlock } from '../types';

class Block implements IBlock {
  index: number;
  timestamp: number;
  data: any;
  previousHash: string;
  hash: string;
  nonce: number;

  constructor(index: number, timestamp: number, data: any, previousHash: string = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return crypto
      .createHash('sha256')
      .update(
        this.index +
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.data) +
        this.nonce
      )
      .digest('hex');
  }

  mineBlock(difficulty: number): void {
    const target = Array(difficulty + 1).join('0');
    
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    
    console.log(`⛏️  Block mined: ${this.hash}`);
  }
}

class Blockchain {
  private chain: Block[];
  private difficulty: number;

  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = parseInt(process.env.BLOCKCHAIN_DIFFICULTY || '4');
  }

  createGenesisBlock(): Block {
    const genesisData = process.env.GENESIS_BLOCK_DATA || 'SecureChain Genesis Block';
    return new Block(0, Date.now(), genesisData, '0');
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data: any): Block {
    const newBlock = new Block(
      this.chain.length,
      Date.now(),
      data,
      this.getLatestBlock().hash
    );
    
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
    
    return newBlock;
  }

  isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        console.error('❌ Current hash mismatch');
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        console.error('❌ Previous hash mismatch');
        return false;
      }
    }

    return true;
  }

  getChain(): Block[] {
    return this.chain;
  }

  getBlockByHash(hash: string): Block | undefined {
    return this.chain.find(block => block.hash === hash);
  }

  verifyData(hash: string, data: any): boolean {
    const block = this.getBlockByHash(hash);
    if (!block) return false;

    const dataHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(data))
      .digest('hex');

    const blockDataHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(block.data))
      .digest('hex');

    return dataHash === blockDataHash;
  }
}

export const blockchain = new Blockchain();

export const addResultToBlockchain = (resultData: any): string => {
  const block = blockchain.addBlock({
    type: 'EXAM_RESULT',
    data: resultData,
    timestamp: Date.now()
  });
  
  return block.hash;
};

export const addCertificateToBlockchain = (certificateData: any): string => {
  const block = blockchain.addBlock({
    type: 'CERTIFICATE',
    data: certificateData,
    timestamp: Date.now()
  });
  
  return block.hash;
};

export const verifyBlockchainIntegrity = (): boolean => {
  return blockchain.isChainValid();
};