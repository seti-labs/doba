// Connection error handling utilities for WebSocket connections

export class ConnectionError extends Error {
	constructor(
		message: string,
		public code?: number,
		public endpoint?: string
	) {
		super(message);
		this.name = 'ConnectionError';
	}
}

export function handleWebSocketError(error: any, endpoint: string): ConnectionError {
	const code = error.code || error.target?.readyState;

	let message = 'Connection failed';

	switch (code) {
		case 1006:
			message = 'Connection closed abnormally (possibly network issue or server down)';
			break;
		case 1000:
			message = 'Connection closed normally';
			break;
		case 1001:
			message = 'Connection closed by endpoint going away';
			break;
		case 1002:
			message = 'Connection closed due to protocol error';
			break;
		case 1003:
			message = 'Connection closed due to unsupported data';
			break;
		default:
			message = error.message || 'Unknown connection error';
	}

	console.warn(`WebSocket connection error to ${endpoint}:`, {
		code,
		message,
		originalError: error
	});

	return new ConnectionError(message, code, endpoint);
}

export function getAlternativeRpcEndpoints(networkId: string): string[] {
	const endpoints: Record<string, string[]> = {
		paseo: [
			'wss://paseo.dotters.network',
			'wss://rpc.ibp.network/paseo',
			'wss://paseo-rpc.polkadot.io'
		],
		polkadot: [
			'wss://rpc.polkadot.io',
			'wss://polkadot-rpc.dwellir.com',
			'wss://rpc.ibp.network/polkadot',
			'wss://polkadot.api.onfinality.io/public-ws'
		],
		rococo: [
			'wss://rococo-rpc.polkadot.io',
			'wss://rococo.api.onfinality.io/public-ws'
		]
	};

	return endpoints[networkId] || [];
}

export async function testRpcConnection(endpoint: string, timeout = 5000): Promise<boolean> {
	return new Promise((resolve) => {
		let ws: WebSocket;
		const timeoutId = setTimeout(() => {
			if (ws) ws.close();
			resolve(false);
		}, timeout);

		try {
			ws = new WebSocket(endpoint);

			ws.onopen = () => {
				clearTimeout(timeoutId);
				ws.close();
				resolve(true);
			};

			ws.onerror = () => {
				clearTimeout(timeoutId);
				resolve(false);
			};

			ws.onclose = (event) => {
				clearTimeout(timeoutId);
				// Code 1000 means normal closure after successful connection
				resolve(event.code === 1000);
			};

		} catch (error) {
			clearTimeout(timeoutId);
			resolve(false);
		}
	});
}