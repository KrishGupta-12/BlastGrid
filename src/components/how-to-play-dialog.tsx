import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BombIcon, VenetianMask, Zap } from "lucide-react";
import { PowerupBombRadiusIcon, PowerupSpeedIcon, SoftObstacleIcon } from "./icons";

type HowToPlayDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export function HowToPlayDialog({ isOpen, onOpenChange }: HowToPlayDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center">How to Play BlastGrid</DialogTitle>
          <DialogDescription className="text-center text-lg">
            Your guide to becoming a grid-blasting champion!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 text-sm md:text-base">
            <div>
                <h3 className="font-bold text-lg mb-2">Objective</h3>
                <p>The goal is to defeat all enemies (<VenetianMask className="inline h-5 w-5 text-red-500"/>) on the screen to advance to the next level. Be careful, your own bombs can hurt you!</p>
            </div>

            <div>
                <h3 className="font-bold text-lg mb-2">Controls</h3>
                <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                        <div className="flex gap-1">
                            <span className="p-1 border rounded-md"><ArrowUp /></span>
                            <span className="p-1 border rounded-md"><ArrowDown /></span>
                            <span className="p-1 border rounded-md"><ArrowLeft /></span>
                            <span className="p-1 border rounded-md"><ArrowRight /></span>
                        </div>
                        <span>Use the <strong>Arrow Keys</strong> to move your character around the grid.</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="p-2 border rounded-md font-mono text-sm">SPACE</span>
                        <span>Press the <strong>Spacebar</strong> to plant a bomb (<BombIcon className="inline h-5 w-5"/>).</span>
                    </li>
                </ul>
            </div>

             <div>
                <h3 className="font-bold text-lg mb-2">Gameplay Elements</h3>
                <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                       <SoftObstacleIcon className="w-8 h-8"/>
                       <span><strong>Soft Obstacles:</strong> These can be destroyed by bombs to clear a path. They might drop power-ups!</span>
                    </li>
                     <li className="flex items-center gap-2">
                       <PowerupBombRadiusIcon className="w-8 h-8 text-accent"/>
                       <span><strong>Blast Power-up:</strong> Increases the explosion radius of your bombs.</span>
                    </li>
                     <li className="flex items-center gap-2">
                        <PowerupSpeedIcon className="w-8 h-8 text-accent" />
                       <span><strong>Speed Power-up:</strong> Makes you move faster across the grid.</span>
                    </li>
                </ul>
            </div>
        </div>

        <DialogFooter className="sm:justify-center">
            <DialogClose asChild>
                <Button>Got it!</Button>
            </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
