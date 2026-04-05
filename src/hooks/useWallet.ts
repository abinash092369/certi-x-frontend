import { useState, useEffect, useCallback } from "react";
import { BrowserProvider } from "ethers";
import { getNetworkByChainId, isCorrectNetwork, type NetworkConfig } from "@/utils/network";

interface WalletState {
  address: string | null;
  shortAddress: string;
  chainId: number | null;
  network: NetworkConfig | undefined;
  isConnected: boolean;
  isConnecting: boolean;
  isWrongNetwork: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

function shorten(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function getEthereum(): any {
  return (window as any).ethereum;
}

export function useWallet(): WalletState {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const network = chainId ? getNetworkByChainId(chainId) : undefined;
  const isWrongNetwork = chainId !== null && !isCorrectNetwork(chainId);

  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length === 0) {
      setAddress(null);
    } else {
      setAddress(accounts[0]);
    }
  }, []);

  const handleChainChanged = useCallback((hexChainId: string) => {
    setChainId(parseInt(hexChainId, 16));
  }, []);

  useEffect(() => {
    const eth = getEthereum();
    if (!eth) return;

    eth.on("accountsChanged", handleAccountsChanged);
    eth.on("chainChanged", handleChainChanged);

    eth.request({ method: "eth_accounts" }).then((accounts: string[]) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        eth.request({ method: "eth_chainId" }).then((cid: string) => {
          setChainId(parseInt(cid, 16));
        });
      }
    });

    return () => {
      eth.removeListener("accountsChanged", handleAccountsChanged);
      eth.removeListener("chainChanged", handleChainChanged);
    };
  }, [handleAccountsChanged, handleChainChanged]);

  const connect = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) {
      setError("MetaMask is not installed. Please install MetaMask to continue.");
      return;
    }
    setIsConnecting(true);
    setError(null);
    try {
      const provider = new BrowserProvider(eth);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAddress(accounts[0]);
      const net = await provider.getNetwork();
      setChainId(Number(net.chainId));
    } catch (err: any) {
      if (err.code === 4001) {
        setError("Connection rejected by user");
      } else {
        setError(err.message || "Failed to connect wallet");
      }
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
    setError(null);
  }, []);

  return {
    address,
    shortAddress: address ? shorten(address) : "",
    chainId,
    network,
    isConnected: !!address,
    isConnecting,
    isWrongNetwork,
    error,
    connect,
    disconnect,
  };
}
