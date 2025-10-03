"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Bomb, Flag, RotateCcw, Smile, Frown, Meh, Trophy, TimerIcon } from 'lucide-react';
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

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const difficulties = {
  EASY: { size: 9, bombs: 10 },
  MEDIUM: { size: 16, bombs: 40 },
  HARD: { size: 24, bombs: 99 },
};

export default function Game() {
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [grid, setGrid] = useState<Grid>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('LOBBY');
  const [flagsPlaced, setFlagsPlaced] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);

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
          setFlagsPlaced(f => f + 1);
        };
      });
      setGrid(finalGrid);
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
    if (gameStatus !== 'PLAYING' && gameStatus !== 'LOBBY') return;
     if (grid[row][col].isRevealed) return;

    const newGrid = JSON.parse(JSON.stringify(grid));
    const cell = newGrid[row][col];

   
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
      if (cell.hasBomb) return <Bomb className="w-5 h-5 sm:w-6 sm:h-6 text-destructive animate-pulse-bomb" />;
      if (cell.adjacentBombs > 0) {
        return <span className={cn('font-bold text-lg sm:text-xl font-mono', `cell-number-${cell.adjacentBombs}`)}>{cell.adjacentBombs}</span>;
      }
    }
    return null;
  }

  const getStatusIcon = () => {
    switch (gameStatus) {
      case 'PLAYING': return <Smile className="text-yellow-400" onMouseDown={() => setIsMouseDown(true)} onMouseUp={() => setIsMouseDown(false)} onMouseLeave={() => setIsMouseDown(false)} />;
      case 'WON': return <Trophy className="text-green-400" />;
      case 'LOST': return <Frown className="text-red-400" />;
      default: return <Meh className="text-gray-400" />;
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="w-full max-w-max bg-card/50 p-2 sm:p-4 rounded-lg border-4 border-muted shadow-lg">
        <div className="flex justify-between items-center mb-4 gap-2 sm:gap-4">
            <Select onValueChange={(value: Difficulty) => setDifficulty(value)} defaultValue={difficulty} disabled={gameStatus === 'PLAYING'}>
              <SelectTrigger className="w-[110px] sm:w-[130px] font-mono">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EASY">Easy</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HARD">Hard</SelectItem>
              </SelectContent>
            </Select>

            <Button size="icon" variant="ghost" onClick={restartGame} className="rounded-full w-12 h-12">
                {getStatusIcon()}
            </Button>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex items-center justify-center bg-black text-red-500 font-mono text-2xl sm:text-3xl p-2 rounded-md w-20 h-12 border-2 border-muted">
                <TimerIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                {String(Math.min(timer, 999)).padStart(3, '0')}
              </div>
              <div className="flex items-center justify-center bg-black text-red-500 font-mono text-2xl sm:text-3xl p-2 rounded-md w-20 h-12 border-2 border-muted">
                <Flag className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                {String(bombCount - flagsPlaced).padStart(3, '0')}
              </div>
            </div>
        </div>
        
        <div 
          className="bg-card p-1 sm:p-2 rounded-lg border-2 border-muted shadow-inner grid"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(
                    "aspect-square border flex items-center justify-center cursor-pointer transition-colors text-base sm:text-xl",
                    "border-outset active:border-inset",
                    {
                      'border-inset bg-muted/60': cell.isRevealed,
                      'bg-card hover:bg-muted/30': !cell.isRevealed,
                      'bg-red-500/50': cell.isExploded,
                    }
                  )}
                  style={{
                    borderStyle: cell.isRevealed ? 'inset' : 'outset',
                    borderWidth: '3px',
                    borderColor: 'hsl(var(--secondary))',
                  }}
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
                    <AlertDialogDescription className="text-center text-lg">
                        {gameStatus === 'WON' ? `You cleared the board in ${formatTime(timer)}!` : 'You clicked on a bomb!'}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={restartGame}>Play Again</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
