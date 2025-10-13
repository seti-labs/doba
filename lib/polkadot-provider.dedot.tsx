"use client";

import {
  type ContractDeployment,
  type NetworkId,
  type NetworkInfo,
  paseo,
  paseoAssetHub,
  paseoPeople,
  polkadot,
  polkadotAssetHub,
  polkadotPeople,
  TypinkProvider,
} from "typink";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Create custom network configurations with reliable RPC endpoints
export const SUPPORTED_NETWORKS = [
  {
    ...paseo,
    rpcUrls: ["wss://paseo.dotters.network", "wss://rpc.ibp.network/paseo"]
  },
  // Temporarily disable Asset Hub networks to avoid connection issues
  // paseoAssetHub,
  // paseoPeople,
  {
    ...polkadot,
    rpcUrls: ["wss://rpc.polkadot.io", "wss://polkadot-rpc.dwellir.com", "wss://rpc.ibp.network/polkadot"]
  },
  // polkadotAssetHub, // Disabled due to connection issues
  // polkadotPeople,
];

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

export function PolkadotProvider({
  children,
  appName = "DOBA NFT Marketplace",
  defaultCaller = "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
  supportedNetworks = SUPPORTED_NETWORKS,
}: {
  children: React.ReactNode;
  appName?: string;
  defaultCaller?: string;
  defaultNetworkId?: NetworkId;
  deployments?: ContractDeployment[];
  supportedNetworks?: NetworkInfo[];
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <TypinkProvider
        appName={appName}
        defaultCaller={defaultCaller}
        supportedNetworks={supportedNetworks}
        defaultNetworkIds={supportedNetworks.map((network) => network.id)}
        cacheMetadata={true}
      >
        {children}
      </TypinkProvider>
    </QueryClientProvider>
  );
}
