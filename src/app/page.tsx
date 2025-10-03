import { Button } from "@/components/ui/button";
import { Gamepad2, Trophy } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/header";

export default function Home() {
  return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4">
        <main className="flex-1 flex flex-col items-center justify-center">
        <div className="absolute top-0 left-0 w-full h-full bg-grid-small-white/[0.2] -z-10"></div>
          <div className="absolute pointer-events-none inset-0 flex items-center justify-center bg-background [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] -z-10"></div>

          <h1 className="text-6xl md:text-8xl font-bold font-headline bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 py-4">
            BlastGrid
          </h1>

          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-neutral-300">
            The classic bomb-finding puzzle game, reimagined with a modern, dark twist.
            Test your logic, race the clock, and climb the global leaderboard.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <Link href="/signup" passHref>
              <Button size="lg" className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 transform hover:scale-105">
                <Gamepad2 className="mr-3 h-6 w-6" />
                Play Now
              </Button>
            </Link>
            <Link href="/leaderboard" passHref>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2 border-primary/50 hover:bg-primary/10 hover:text-primary-foreground transition-all duration-300 transform hover:scale-105">
                <Trophy className="mr-3 h-6 w-6" />
                View Leaderboard
              </Button>
            </Link>
          </div>
        </main>
      </div>
  );
}
