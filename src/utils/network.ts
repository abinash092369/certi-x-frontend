export interface NetworkConfig {
  chainId: number;
  chainIdHex: string;
  name: string;
  rpcUrl: string;
  explorer: string;
  currency: { name: string; symbol: string; decimals: number };
}

export const SUPPORTED_NETWORK: NetworkConfig = {
  chainId: 11155111,
  chainIdHex: "0xaa36a7",
  name: "Sepolia Testnet",
  rpcUrl: "https://rpc.sepolia.org",
  explorer: "https://sepolia.etherscan.io",
  currency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
};

export function getNetworkByChainId(chainId: number): NetworkConfig | undefined {
  if (chainId === SUPPORTED_NETWORK.chainId) return SUPPORTED_NETWORK;
  return undefined;
}

export function isCorrectNetwork(chainId: number | null): boolean {
  return chainId === SUPPORTED_NETWORK.chainId;
}

export async function switchToSepolia(): Promise<void> {
  const eth = (window as any).ethereum;
  if (!eth) return;
  const net = SUPPORTED_NETWORK;
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: net.chainIdHex }],
    });
  } catch (err: any) {
    if (err.code === 4902) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId: net.chainIdHex,
          chainName: net.name,
          rpcUrls: [net.rpcUrl],
          blockExplorerUrls: [net.explorer],
          nativeCurrency: net.currency,
        }],
      });
    } else {
      throw err;
    }
  }
}
