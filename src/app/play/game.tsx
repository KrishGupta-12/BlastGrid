"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Bomb, Flag, Smile, Frown, Meh, Trophy, TimerIcon, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';
import { formatTime } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useFirebase, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

type Cell = {
  hasBomb: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentBombs: number;
  isExploded?: boolean;
};

type Grid = Cell[][];

type GameStatus = 'LOBBY' | 'PLAYING' | 'WON' | 'LOST';

type Position = {
  row: number;
  col: number;
};

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'MASTER';

const difficulties = {
  EASY: { size: 5, bombs: 3 },
  MEDIUM: { size: 8, bombs: 10 },
  HARD: { size: 10, bombs: 15 },
  MASTER: { size: 12, bombs: 20 },
};

type UserProfile = {
  personalBests?: {
    [key in Difficulty]?: number;
  }
}

function PersonalBest({ difficulty }: { difficulty: Difficulty }) {
    const { firestore, user } = useFirebase();
  
    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);
  
    const { data: userProfile, isLoading } = useDoc<UserProfile>(userDocRef);

    const bestTime = userProfile?.personalBests?.[difficulty];

    return (
        <div className="flex items-center gap-2 text-primary">
            <Star className="w-5 h-5" />
            <span className="font-mono text-xl">
                {isLoading ? <Skeleton className="h-6 w-20" /> : (bestTime ? formatTime(bestTime) : '--:--')}
            </span>
        </div>
    );
}

export default function Game() {
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [grid, setGrid] = useState<Grid>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('LOBBY');
  const [flagsPlaced, setFlagsPlaced] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userDocRef);

  const { size: gridSize, bombs: bombCount } = useMemo(() => difficulties[difficulty], [difficulty]);

  const createEmptyGrid = useCallback((): Grid => {
    return Array(gridSize).fill(null).map(() =>
      Array(gridSize).fill(null).map(() => ({
        hasBomb: false,
        isRevealed: false,
        isFlagged: false,
        adjacentBombs: 0,
      }))
    );
  }, [gridSize]);

  const restartGame = useCallback(() => {
    setGrid(createEmptyGrid());
    setGameStatus('LOBBY');
    setFlagsPlaced(0);
    setTimer(0);
  }, [createEmptyGrid]);

  useEffect(() => {
    restartGame();
  }, [difficulty, restartGame]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameStatus === 'PLAYING') {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStatus]);

  const plantBombsAndCalculate = (initialClick: Position): Grid => {
    let bombsPlaced = 0;
    const newGrid = createEmptyGrid();

    while (bombsPlaced < bombCount) {
      const row = Math.floor(Math.random() * gridSize);
      const col = Math.floor(Math.random() * gridSize);
      const isInitialClick = row === initialClick.row && col === initialClick.col;
      if (!newGrid[row][col].hasBomb && !isInitialClick) {
        newGrid[row][col].hasBomb = true;
        bombsPlaced++;
      }
    }

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        if (newGrid[row][col].hasBomb) continue;
        let count = 0;
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            const newRow = row + r;
            const newCol = col + c;
            if (newRow >= 0 && newRow < gridSize && newCol >= 0 && newCol < gridSize && newGrid[newRow][newCol].hasBomb) {
              count++;
            }
          }
        }
        newGrid[row][col].adjacentBombs = count;
      }
    }
    return newGrid;
  };

  const revealCell = (row: number, col: number, currentGrid: Grid): Grid => {
    const newGrid = JSON.parse(JSON.stringify(currentGrid));
    const queue: Position[] = [{ row, col }];
    const visited = new Set<string>([`${row},${col}`]);

    while (queue.length > 0) {
      const { row: r, col: c } = queue.shift()!;
      const cell = newGrid[r][c];

      if (cell.isFlagged) continue;
      
      if (!cell.isRevealed) {
        cell.isRevealed = true;
        if(cell.isFlagged) {
          cell.isFlagged = false;
          setFlagsPlaced(f => f - 1);
        }
      }

      if (cell.adjacentBombs === 0 && !cell.hasBomb) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const newRow = r + dr;
            const newCol = c + dc;
            const key = `${newRow},${newCol}`;

            if (newRow >= 0 && newRow < gridSize && newCol >= 0 && newCol < gridSize && !visited.has(key)) {
              visited.add(key);
              queue.push({ row: newRow, col: newCol });
            }
          }
        }
      }
    }
    return newGrid;
  };
  
  const checkForWin = (currentGrid: Grid) => {
    const nonBombCells = gridSize * gridSize - bombCount;
    const revealedCount = currentGrid.flat().filter(cell => cell.isRevealed && !cell.hasBomb).length;
    if (revealedCount === nonBombCells) {
      setGameStatus('WON');
      const finalGrid = JSON.parse(JSON.stringify(currentGrid));
      finalGrid.flat().forEach(cell => {
        if (cell.hasBomb && !cell.isFlagged) {
          cell.isFlagged = true;
        };
      });
      setFlagsPlaced(bombCount);
      setGrid(finalGrid);
      
      if(user && firestore && userDocRef) {
        const currentBest = userProfile?.personalBests?.[difficulty] ?? Infinity;
        if (timer < currentBest) {
            const newPersonalBests = {
              personalBests: {
                  ...userProfile?.personalBests,
                  [difficulty]: timer
              }
            };
            // Non-blocking write with contextual error handling
            setDoc(userDocRef, newPersonalBests, { merge: true })
              .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: userDocRef.path,
                  operation: 'update',
                  requestResourceData: newPersonalBests,
                });
                errorEmitter.emit('permission-error', permissionError);
              });
        }
      }
    }
  };


  const handleCellClick = (row: number, col: number) => {
    if (gameStatus === 'LOST' || gameStatus === 'WON') return;
    
    let currentGrid = grid;
    if (gameStatus === 'LOBBY') {
      const newGrid = plantBombsAndCalculate({ row, col });
      setGrid(newGrid);
      setGameStatus('PLAYING');
      currentGrid = newGrid;
    }
    
    const cell = currentGrid[row][col];
    if (cell.isFlagged || cell.isRevealed) return;

    if (cell.hasBomb) {
      setGameStatus('LOST');
      const newGrid = JSON.parse(JSON.stringify(currentGrid));
      newGrid.flat().forEach(c => { if (c.hasBomb) c.isRevealed = true; });
      newGrid[row][col].isExploded = true; // custom flag for styling
      setGrid(newGrid);
      return;
    }

    const newGrid = revealCell(row, col, currentGrid);
    setGrid(newGrid);
    checkForWin(newGrid);
  };
  
  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (gameStatus === 'LOST' || gameStatus === 'WON') return;
    if (grid.length === 0 || grid[row][col].isRevealed) return;

    const newGrid = JSON.parse(JSON.stringify(grid));
    const cell = newGrid[row][col];

    if (gameStatus === 'LOBBY') {
       const initialGrid = plantBombsAndCalculate({ row: -1, col: -1 }); // Don't protect any cell
       setGrid(initialGrid);
       setGameStatus('PLAYING');
       // We need to use the new grid for the logic below
       if (initialGrid[row][col].isFlagged) {
         initialGrid[row][col].isFlagged = false;
         setFlagsPlaced(f => f - 1);
       } else if (flagsPlaced < bombCount) {
         initialGrid[row][col].isFlagged = true;
         setFlagsPlaced(f => f + 1);
       }
       setGrid(initialGrid);
       return;
    }
   
    if (cell.isFlagged) {
      cell.isFlagged = false;
      setFlagsPlaced(f => f - 1);
    } else if (flagsPlaced < bombCount) {
      cell.isFlagged = true;
      setFlagsPlaced(f => f + 1);
    }
    setGrid(newGrid);
  }

  const getCellContent = (cell: Cell) => {
    if (cell.isFlagged) return <Flag className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />;
    if (cell.isRevealed) {
      if (cell.hasBomb) return <Bomb className="w-5 h-5 sm:w-6 sm:h-6 text-destructive-foreground animate-pulse-bomb" />;
      if (cell.adjacentBombs > 0) {
        return <span className={cn('font-bold text-lg sm:text-xl font-mono', `cell-number-${cell.adjacentBombs}`)}>{cell.adjacentBombs}</span>;
      }
    }
    return null;
  }

  const getStatusIcon = () => {
    const iconProps = {
        className:"w-10 h-10",
        onMouseDown: () => setIsMouseDown(true),
        onMouseUp: () => setIsMouseDown(false),
        onMouseLeave: () => setIsMouseDown(false)
    }
    switch (gameStatus) {
      case 'PLAYING': return <Smile {...iconProps} className={cn(iconProps.className, "text-yellow-400")} />;
      case 'WON': return <Trophy {...iconProps} className={cn(iconProps.className, "text-green-400")} />;
      case 'LOST': return <Frown {...iconProps} className={cn(iconProps.className, "text-red-400")} />;
      default: return <Meh {...iconProps} className={cn(iconProps.className, "text-gray-400")} />;
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="w-full max-w-max bg-card p-2 sm:p-4 rounded-lg border-4 border-muted shadow-lg">
         <div className="flex justify-between items-center mb-4 gap-2 sm:gap-4">
          <div className="flex flex-col gap-2">
            <Select onValueChange={(value: Difficulty) => setDifficulty(value)} defaultValue={difficulty} disabled={gameStatus === 'PLAYING'}>
              <SelectTrigger className="w-[110px] sm:w-[130px] font-mono">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EASY">Easy</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HARD">Hard</SelectItem>
                <SelectItem value="MASTER">Master</SelectItem>
              </SelectContent>
            </Select>
            {user && <PersonalBest difficulty={difficulty} />}
          </div>

          <Button size="icon" variant="ghost" onClick={restartGame} className="rounded-full w-12 h-12">
              {getStatusIcon()}
          </Button>
            
          <div className="flex flex-col items-end gap-2">
              <div className="flex items-center justify-center bg-black text-primary font-mono text-2xl sm:text-3xl p-2 rounded-md w-28 h-12 border-2 border-muted">
                <TimerIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                {String(Math.min(timer, 999)).padStart(3, '0')}
              </div>
              <div className="flex items-center justify-center bg-black text-primary font-mono text-2xl sm:text-3xl p-2 rounded-md w-28 h-12 border-2 border-muted">
                <Flag className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                {String(bombCount - flagsPlaced).padStart(3, '0')}
              </div>
          </div>
        </div>
        
        <div 
          className="bg-muted/30 p-1 sm:p-2 rounded-lg border-2 border-muted shadow-inner grid"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(
                    "aspect-square border-4 flex items-center justify-center cursor-pointer transition-colors text-base sm:text-xl",
                    "border-secondary hover:border-primary/50",
                    isMouseDown && !cell.isRevealed && "border-inset",
                    {
                      'border-inset bg-background/30': cell.isRevealed,
                      'border-outset bg-secondary': !cell.isRevealed,
                      'bg-red-500/80': cell.isExploded,
                    }
                  )}
                   onMouseDown={() => setIsMouseDown(true)}
                   onMouseUp={() => setIsMouseDown(false)}
                   onMouseLeave={() => setIsMouseDown(false)}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  onContextMenu={(e) => handleRightClick(e, rowIndex, colIndex)}
                >
                  {getCellContent(cell)}
                </div>
              ))
          )}
        </div>
      </div>

       <AlertDialog open={gameStatus === 'WON' || gameStatus === 'LOST'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-3xl font-bold text-center">
                        {gameStatus === 'WON' ? 'You Win!' : 'Game Over'}
                    </AlertDialogTitle>
                    <div className="text-center text-muted-foreground pt-2">
                      {gameStatus === 'WON' ? (
                        <div>
                          <p>You cleared the board in {formatTime(timer)}!</p>
                          {user && <p className="text-sm mt-2">Your score has been saved.</p>}
                          {!user && <p className="text-sm mt-2">Log in to save your personal best scores.</p>}
                        </div>
                      ) : <p>You clicked on a bomb!</p>}
                    </div>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={restartGame}>Play Again</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}

    