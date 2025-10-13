import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { ProfilePage } from "@/components/pages/profile-page";

export default function Profile() {
	return (
		<div className="min-h-screen flex flex-col">
			<Navigation />
			<main className="flex-1">
				<ProfilePage />
			</main>
			<Footer />
		</div>
	);
}