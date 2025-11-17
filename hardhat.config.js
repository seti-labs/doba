import "@nomicfoundation/hardhat-ethers";
import "dotenv/config";

/** @type import('hardhat/config').HardhatUserConfig */
export default {
	solidity: {
		version: "0.8.20",
		settings: {
			optimizer: {
				enabled: true,
				runs: 200
			}
		}
	},
	networks: {
		moonbeam: {
			type: "http",
			url: "https://rpc.api.moonbeam.network",
			chainId: 1284,
			accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
		},
		moonbase: {
			type: "http",
			url: "https://rpc.api.moonbase.moonbeam.network",
			chainId: 1287,
			accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
		},
	},
	etherscan: {
		apiKey: {
			moonbeam: process.env.MOONSCAN_API_KEY || "",
			moonbaseAlpha: process.env.MOONSCAN_API_KEY || ""
		}
	}
};
