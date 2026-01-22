
import { Block } from '../types';

class Blockchain {
  private chain: Block[] = [];

  constructor() {
    const savedChain = localStorage.getItem('securechain_blocks');
    if (savedChain) {
      this.chain = JSON.parse(savedChain);
    } else {
      // Create Genesis Block
      this.createGenesisBlock();
    }
  }

  private async generateHash(block: Omit<Block, 'hash'>): Promise<string> {
    const msgUint8 = new TextEncoder().encode(JSON.stringify(block));
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private async createGenesisBlock() {
    const genesisData = { message: "SecureChain Genesis Block" };
    const timestamp = Date.now();
    const block: Block = {
      index: 0,
      timestamp,
      data: genesisData,
      previousHash: "0",
      hash: ""
    };
    block.hash = await this.generateHash(block);
    this.chain = [block];
    this.save();
  }

  async addBlock(data: any): Promise<Block> {
    const previousBlock = this.chain[this.chain.length - 1];
    const index = previousBlock.index + 1;
    const timestamp = Date.now();
    const previousHash = previousBlock.hash;
    
    const newBlock: Block = {
      index,
      timestamp,
      data,
      previousHash,
      hash: ""
    };
    
    newBlock.hash = await this.generateHash(newBlock);
    this.chain.push(newBlock);
    this.save();
    return newBlock;
  }

  getChain() {
    return [...this.chain].reverse();
  }

  private save() {
    localStorage.setItem('securechain_blocks', JSON.stringify(this.chain));
  }
}

export const blockchainService = new Blockchain();
