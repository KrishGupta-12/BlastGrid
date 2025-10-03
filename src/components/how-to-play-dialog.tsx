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
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Star, VenetianMask, Mouse, ChevronsUp } from "lucide-react";

type HowToPlayDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export function HowToPlayDialog({ isOpen, onOpenChange }: HowToPlayDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center">How to Play</DialogTitle>
          <DialogDescription className="text-center text-lg">
            Your guide to surviving the horde!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 text-sm md:text-base">
            <div>
                <h3 className="font-bold text-lg mb-2">Objective</h3>
                <p>Survive as long as you can against endless waves of enemies (<VenetianMask className="inline h-5 w-5 text-red-500"/>). Your character will attack automatically.</p>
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
                        <span>Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to move.</span>
                    </li>
                     <li className="flex items-center gap-2">
                        <Mouse className="w-8 h-8 p-1 border rounded-md"/>
                        <span>Focus on dodging! Your character aims and shoots on its own.</span>
                    </li>
                </ul>
            </div>

             <div>
                <h3 className="font-bold text-lg mb-2">Progression</h3>
                <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                       <Star className="w-6 h-6 text-green-400"/>
                       <span>Defeated enemies drop <strong>XP orbs</strong>. Collect them to level up.</span>
                    </li>
                     <li className="flex items-center gap-2">
                        <ChevronsUp className="w-6 h-6 text-primary"/>
                       <span>When you <strong>level up</strong>, you get to choose one of three random upgrades to become more powerful.</span>
                    </li>
                </ul>
            </div>
        </div>

        <DialogFooter className="sm:justify-center">
            <DialogClose asChild>
                <Button>Let's Go!</Button>
            </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
