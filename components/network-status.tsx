"use client";

import { useState, useEffect } from "react";
import { testRpcConnection, getAlternativeRpcEndpoints } from "@/lib/connection-utils";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

interface NetworkStatusProps {
	networkId: string;
	rpcEndpoint: string;
	className?: string;
}

export function NetworkStatus({ networkId, rpcEndpoint, className = "" }: NetworkStatusProps) {
	const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
	const [currentEndpoint, setCurrentEndpoint] = useState(rpcEndpoint);

	useEffect(() => {
		let mounted = true;

		async function checkConnection() {
			setStatus('checking');

			// Test current endpoint
			const isConnected = await testRpcConnection(currentEndpoint);

			if (!mounted) return;

			if (isConnected) {
				setStatus('connected');
				return;
			}

			// Try alternative endpoints
			const alternatives = getAlternativeRpcEndpoints(networkId);

			for (const endpoint of alternatives) {
				if (endpoint === currentEndpoint) continue;

				const isAlternativeConnected = await testRpcConnection(endpoint);

				if (!mounted) return;

				if (isAlternativeConnected) {
					setCurrentEndpoint(endpoint);
					setStatus('connected');
					return;
				}
			}

			// All endpoints failed
			setStatus('error');
		}

		checkConnection();

		return () => {
			mounted = false;
		};
	}, [networkId, rpcEndpoint, currentEndpoint]);

	const getStatusIcon = () => {
		switch (status) {
			case 'checking':
				return <Loader2 className="h-4 w-4 animate-spin text-yellow-500" />;
			case 'connected':
				return <CheckCircle className="h-4 w-4 text-green-500" />;
			case 'error':
				return <AlertCircle className="h-4 w-4 text-red-500" />;
		}
	};

	const getStatusText = () => {
		switch (status) {
			case 'checking':
				return 'Connecting...';
			case 'connected':
				return `Connected to ${networkId}`;
			case 'error':
				return `Connection failed`;
		}
	};

	return (
		<div className={`flex items-center space-x-2 ${className}`}>
			{getStatusIcon()}
			<span className="text-sm text-gray-600">
				{getStatusText()}
			</span>
			{status === 'error' && (
				<button
					onClick={() => window.location.reload()}
					className="text-xs text-blue-600 hover:text-blue-800 underline"
				>
					Retry
				</button>
			)}
		</div>
	);
}