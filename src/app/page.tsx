import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { BombIcon, Gamepad2, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-banner');

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto text-center">
        <div className="relative w-full h-64 md:h-80 lg:h-96 rounded-xl overflow-hidden shadow-2xl mb-8 border-4 border-primary">
          {heroImage &&
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              style={{ objectFit: 'cover' }}
              priority
              data-ai-hint={heroImage.imageHint}
            />
          }
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline font-bold text-white drop-shadow-lg">
              BlastGrid
            </h1>
          </div>
        </div>

        <p className="mt-4 max-w-2xl mx-auto text-xl text-foreground/80">
          Navigate the grid, plant bombs, and outsmart your enemies in this retro-inspired arcade battle!
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link href="/play" passHref>
            <Button size="lg" className="text-lg px-8 py-6">
              <Gamepad2 className="mr-2 h-6 w-6" />
              Start New Game
            </Button>
          </Link>
          <Link href="/leaderboard" passHref>
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
              <Trophy className="mr-2 h-6 w-6" />
              Leaderboard
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BombIcon className="text-primary"/>
                Strategic Gameplay
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Use bombs to clear paths and trap your foes. Every move counts!
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                Power-Ups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Collect power-ups to increase your bomb's blast radius, your speed, and more.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M13 10h3.5"/><path d="M10 10v7.5"/><path d="M7.5 10H5"/><path d="M10 10c0-1.25.625-2.5 2.5-2.5S15 8.75 15 10c0 1.25-.625 2.5-2.5 2.5h-5c-1.25 0-2.5-.625-2.5-2.5S6.25 5 7.5 5c1.563 0 2.5 1.25 2.5 2.5v2.5"/></svg>
                AI Enemies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Face off against adaptive AI enemies that will hunt you down.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
