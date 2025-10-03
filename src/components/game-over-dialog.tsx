import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "./ui/button";
import Link from "next/link";

type GameOverDialogProps = {
  isOpen: boolean;
  score: number;
  onRestart: () => void;
};

export function GameOverDialog({ isOpen, score, onRestart }: GameOverDialogProps) {
  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-3xl font-bold text-center">Game Over</AlertDialogTitle>
          <AlertDialogDescription className="text-center text-lg">
            You scored {score.toLocaleString()} points!
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center gap-2">
          <Button variant="secondary" asChild>
            <Link href="/">Return to Menu</Link>
          </Button>
          <AlertDialogAction onClick={onRestart}>Play Again</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
