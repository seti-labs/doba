import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { ExplorePage } from "@/components/pages/explore-page";

export default function Explore() {
	return (
		<div className="min-h-screen flex flex-col">
			<Navigation />
			<main className="flex-1">
				<ExplorePage />
			</main>
			<Footer />
		</div>
	);
}