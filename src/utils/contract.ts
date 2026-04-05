import { BrowserProvider, Contract, type Signer, type Provider } from "ethers";

export const CONTRACT_ADDRESS = "0xa6580C9E6888ce3a33FBB203290f80eE99948835";

export const CONTRACT_ABI = [
  {
    inputs: [{ internalType: "string", name: "_name", type: "string" }, { internalType: "string", name: "_course", type: "string" }, { internalType: "string", name: "_id", type: "string" }, { internalType: "string", name: "_ipfsHash", type: "string" }],
    name: "issueCertificate",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "_id", type: "string" }],
    name: "verifyCertificate",
    outputs: [
      { internalType: "bool", name: "", type: "bool" },
      { internalType: "string", name: "", type: "string" },
      { internalType: "string", name: "", type: "string" },
      { internalType: "uint256", name: "", type: "uint256" },
      { internalType: "string", name: "", type: "string" },
      { internalType: "address", name: "", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "admins",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "_id", type: "string" }],
    name: "revokeCertificate",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "bytes32", name: "hash", type: "bytes32" },
      { indexed: false, internalType: "string", name: "name", type: "string" },
      { indexed: false, internalType: "string", name: "course", type: "string" },
      { indexed: false, internalType: "string", name: "ipfsHash", type: "string" },
      { indexed: true, internalType: "address", name: "issuer", type: "address" },
    ],
    name: "CertificateIssued",
    type: "event",
  },
];

// Sepolia chain ID
export const REQUIRED_CHAIN_ID = 11155111;

function getEthereum(): any {
  return (window as any).ethereum;
}

export function getProvider(): BrowserProvider {
  const eth = getEthereum();
  if (!eth) throw new Error("MetaMask is not installed. Please install MetaMask to continue.");
  return new BrowserProvider(eth);
}

export async function getSigner(): Promise<Signer> {
  const provider = getProvider();
  return provider.getSigner();
}

export function getContract(signerOrProvider: Signer | Provider): Contract {
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
}

export async function getReadOnlyContract(): Promise<Contract> {
  const provider = getProvider();
  return getContract(provider);
}

export async function getWriteContract(): Promise<Contract> {
  const signer = await getSigner();
  return getContract(signer);
}

export async function issueCertificate(
  name: string,
  course: string,
  certId: string,
  ipfsHash: string
): Promise<{ txHash: string; blockNumber: number }> {
  const contract = await getWriteContract();
  const tx = await contract.issueCertificate(name, course, certId, ipfsHash);
  const receipt = await tx.wait();
  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

export interface VerifyResult {
  exists: boolean;
  name: string;
  course: string;
  timestamp: number;
  ipfsHash: string;
  issuer: string;
}

export async function verifyCertificate(certId: string): Promise<VerifyResult> {
  const contract = await getReadOnlyContract();
  const [exists, name, course, timestamp, ipfsHash, issuer] = await contract.verifyCertificate(certId);
  return {
    exists,
    name,
    course,
    timestamp: Number(timestamp),
    ipfsHash,
    issuer,
  };
}

export async function checkIsAdmin(address: string): Promise<boolean> {
  try {
    const contract = await getReadOnlyContract();
    const owner: string = await contract.owner();
    if (owner.toLowerCase() === address.toLowerCase()) return true;
    const isAdmin: boolean = await contract.admins(address);
    return isAdmin;
  } catch {
    return false;
  }
}
