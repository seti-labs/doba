export function Footer() {
	return (
		<footer className="bg-gray-50 border-t">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
				<div className="grid grid-cols-1 md:grid-cols-4 gap-8">
					<div className="col-span-1">
						<div className="flex items-center space-x-2 mb-4">
							<div className="w-8 h-8 bg-blue-600 rounded-lg"></div>
							<span className="text-xl font-bold text-gray-900">DOBA</span>
						</div>
						<p className="text-gray-600 text-sm">
							A modern NFT marketplace built on Polkadot with polkadot-ui components.
						</p>
					</div>

					<div>
						<h3 className="font-semibold text-gray-900 mb-3">Marketplace</h3>
						<ul className="space-y-2 text-sm text-gray-600">
							<li><a href="/explore" className="hover:text-gray-900">Explore NFTs</a></li>
							<li><a href="/create" className="hover:text-gray-900">Create NFT</a></li>
							<li><a href="/collections" className="hover:text-gray-900">Collections</a></li>
							<li><a href="/auctions" className="hover:text-gray-900">Auctions</a></li>
						</ul>
					</div>

					<div>
						<h3 className="font-semibold text-gray-900 mb-3">Resources</h3>
						<ul className="space-y-2 text-sm text-gray-600">
							<li><a href="/docs" className="hover:text-gray-900">Documentation</a></li>
							<li><a href="/api" className="hover:text-gray-900">API Reference</a></li>
							<li><a href="/support" className="hover:text-gray-900">Support</a></li>
							<li><a href="/faq" className="hover:text-gray-900">FAQ</a></li>
						</ul>
					</div>

					<div>
						<h3 className="font-semibold text-gray-900 mb-3">Community</h3>
						<ul className="space-y-2 text-sm text-gray-600">
							<li><a href="#" className="hover:text-gray-900">Discord</a></li>
							<li><a href="#" className="hover:text-gray-900">Twitter</a></li>
							<li><a href="#" className="hover:text-gray-900">GitHub</a></li>
							<li><a href="#" className="hover:text-gray-900">Blog</a></li>
						</ul>
					</div>
				</div>

				<div className="border-t pt-8 mt-8 flex flex-col md:flex-row justify-between items-center">
					<p className="text-sm text-gray-600">
						© 2024 DOBA. Built with polkadot-ui components.
					</p>
					<div className="flex space-x-6 mt-4 md:mt-0">
						<a href="/privacy" className="text-sm text-gray-600 hover:text-gray-900">Privacy Policy</a>
						<a href="/terms" className="text-sm text-gray-600 hover:text-gray-900">Terms of Service</a>
					</div>
				</div>
			</div>
		</footer>
	);
}