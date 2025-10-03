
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
import { formatTime } from "@/lib/utils";

type GameOverDialogProps = {
  isOpen: boolean;
  score: number; // Score is now time survived in seconds
  onRestart: () => void;
};

export function GameOverDialog({ isOpen, score, onRestart }: GameOverDialogProps) {
  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-3xl font-bold text-center">Game Over</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-center text-lg">
              You survived for:
              <div className="text-2xl font-bold text-primary">{formatTime(score)}</div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center gap-2">
          <Button variant="secondary" asChild>
            <Link href="/leaderboard">View Leaderboard</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">Return to Menu</Link>
          </Button>
          <AlertDialogAction onClick={onRestart}>Play Again</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
