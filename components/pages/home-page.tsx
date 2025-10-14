import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Palette, Shield, Zap, Globe } from "lucide-react";
import { memo } from "react";

export const HomePage = memo(function HomePage() {
	return (
		<div className="space-y-20">
			{/* Hero Section */}
			<section className="relative">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
					<div className="text-center">
						<h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
							🎵 Discover, Create, and Trade
							<span className="block text-blue-600">Music NFTs on Polkadot</span>
						</h1>
						<p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
							DOBA is a modern music NFT marketplace built with polkadot-ui components,
							offering seamless minting, trading, and streaming on Substrate chains.
						</p>
						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<Button asChild size="lg" className="text-lg px-8">
								<Link href="/explore">
									Explore Music
									<ArrowRight className="ml-2 h-5 w-5" />
								</Link>
							</Button>
							<Button asChild variant="outline" size="lg" className="text-lg px-8">
								<Link href="/create">Mint Your First Track</Link>
							</Button>
						</div>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section className="py-20 bg-gray-50">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<h2 className="text-3xl font-bold text-gray-900 mb-4">
							Why Choose DOBA?
						</h2>
						<p className="text-lg text-gray-600 max-w-2xl mx-auto">
							Built on Polkadot with cutting-edge technology and user experience in mind
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
						<div className="text-center">
							<div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
								<Palette className="h-8 w-8 text-blue-600" />
							</div>
							<h4 className="text-lg font-semibold text-gray-900 mb-2">Easy Creation</h4>
							<p className="text-gray-600">
								Mint music NFTs with just a few clicks. Upload your tracks, add metadata, and mint on Substrate.
							</p>
						</div>

						<div className="text-center">
							<div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
								<Shield className="h-8 w-8 text-green-600" />
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-2">Secure Trading</h3>
							<p className="text-gray-600">
								Built on Polkadot&apos;s secure infrastructure with smart contract safety.
							</p>
						</div>

						<div className="text-center">
							<div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
								<Zap className="h-8 w-8 text-purple-600" />
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-2">Fast Transactions</h3>
							<p className="text-gray-600">
								Lightning-fast transactions with low fees powered by Substrate technology.
							</p>
						</div>

						<div className="text-center">
							<div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
								<Globe className="h-8 w-8 text-orange-600" />
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-2">Cross-Chain Ready</h3>
							<p className="text-gray-600">
								Built for the multi-chain future with Polkadot&apos;s interoperability.
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* Featured Music NFTs Section */}
			<section className="py-20">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<h2 className="text-3xl font-bold text-gray-900 mb-4">
							🎵 Featured Music NFTs
						</h2>
						<p className="text-lg text-gray-600">
							Discover amazing music tracks from artists around the world
						</p>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
						{/* Placeholder Music NFT Cards */}
						{[
							{ id: 1, name: "Midnight Dreams", artist: "ElectroSoul", genre: "Electronic", duration: "3:42" },
							{ id: 2, name: "Ocean Waves", artist: "WaveMaker", genre: "Ambient", duration: "4:15" },
							{ id: 3, name: "Neon Nights", artist: "CyberBeats", genre: "Synthwave", duration: "2:58" }
						].map((track) => (
							<div key={track.id} className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
								<div className={`aspect-square relative flex items-center justify-center ${track.id === 1 ? "bg-gradient-to-br from-purple-400 to-pink-600" :
										track.id === 2 ? "bg-gradient-to-br from-blue-400 to-cyan-600" :
											"bg-gradient-to-br from-pink-400 to-red-600"
									}`}>
									<div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
										<div className="text-white text-4xl">🎵</div>
									</div>
									<div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
										{track.duration}
									</div>
								</div>
								<div className="p-6">
									<div className="mb-2">
										<span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
											{track.genre}
										</span>
									</div>
									<h3 className="font-semibold text-gray-900 mb-2">{track.name}</h3>
									<p className="text-gray-600 text-sm mb-4">by {track.artist}</p>
									<div className="flex justify-between items-center">
										<span className="text-lg font-bold text-gray-900">1.{track.id} DOT</span>
										<Button size="sm" variant="outline">Listen & Buy</Button>
									</div>
								</div>
							</div>
						))}
					</div>

					<div className="text-center mt-12">
						<Button asChild variant="outline" size="lg">
							<Link href="/explore">Explore All Music</Link>
						</Button>
					</div>
				</div>
			</section>

			{/* CTA Section */}
			<section className="py-20 bg-blue-600">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
					<h2 className="text-3xl font-bold text-white mb-4">
						🎵 Ready to Start Your Music NFT Journey?
					</h2>
					<p className="text-xl text-blue-100 mb-8">
						Join thousands of musicians and collectors on DOBA
					</p>
					<div className="flex flex-col sm:flex-row gap-4 justify-center">
						<Button asChild size="lg" variant="secondary" className="text-lg px-8">
							<Link href="/create">Mint Your First Track</Link>
						</Button>
						<Button asChild size="lg" variant="outline" className="text-lg px-8 text-white border-white hover:bg-white hover:text-blue-600">
							<Link href="/explore">Explore Music</Link>
						</Button>
					</div>
				</div>
			</section>
		</div>
	);
});