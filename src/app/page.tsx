import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Bomb, Gamepad2, Puzzle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-full py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="relative w-full h-64 md:h-80 lg:h-96 rounded-xl overflow-hidden shadow-2xl mb-8 border-4 border-primary bg-muted">
          <div className="absolute inset-0 flex items-center justify-center p-4">
             <Bomb size={128} className="text-primary drop-shadow-lg" />
          </div>
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline font-bold text-white drop-shadow-lg">
              BlastGrid
            </h1>
          </div>
        </div>

        <p className="mt-4 max-w-2xl mx-auto text-xl text-foreground/80">
          A retro-style puzzle game of logic and deduction. Can you clear the grid without setting off a bomb?
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link href="/play" passHref>
            <Button size="lg" className="text-lg px-8 py-6">
              <Gamepad2 className="mr-2 h-6 w-6" />
              Play Game
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Puzzle className="text-primary"/>
                Test Your Wits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Use numbers to figure out where the hidden bombs are.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bomb className="text-primary"/>
                Don't Blow It!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                One wrong click and it's game over. Click carefully!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
