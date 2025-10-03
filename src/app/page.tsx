import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Gamepad2, Trophy, Zap, Shield, Swords } from "lucide-react";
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
              Grid Survival
            </h1>
          </div>
        </div>

        <p className="mt-4 max-w-2xl mx-auto text-xl text-foreground/80">
          Dodge endless hordes of enemies, level up your skills, and survive as long as you can in this addictive arcade shooter!
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link href="/play" passHref>
            <Button size="lg" className="text-lg px-8 py-6">
              <Gamepad2 className="mr-2 h-6 w-6" />
              Start Surviving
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
                <Zap className="text-primary"/>
                Endless Action
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Enemies swarm from all directions. Your only goal is to survive.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Swords className="text-primary"/>
                Automatic Combat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Your character attacks automatically, freeing you to focus on movement and strategy.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="text-primary"/>
                Evolve Your Power
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Collect XP from fallen foes to level up and choose powerful new upgrades.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
