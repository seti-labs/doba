import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { CreatePage } from "@/components/pages/create-page";

export default function Create() {
	return (
		<div className="min-h-screen flex flex-col">
			<Navigation />
			<main className="flex-1">
				<CreatePage />
			</main>
			<Footer />
		</div>
	);
}