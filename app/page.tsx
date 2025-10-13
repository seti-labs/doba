import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { HomePage } from "@/components/pages/home-page";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <HomePage />
      </main>
      <Footer />
    </div>
  );
}
