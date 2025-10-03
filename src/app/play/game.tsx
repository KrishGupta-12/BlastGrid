"use client";

import { useState, useEffect } from 'react';
import { type Grid, type Cell, GameStatus, type Position } from '@/lib/types';
import { Bomb, Flag, RotateCcw } from 'lucide-react';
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
import { Card, CardContent } from '@/components/ui/card';

const GRID_SIZE = 10;
const BOMB_COUNT = 15;

const createEmptyGrid = (): Grid => {
  return Array(GRID_SIZE).fill(null).map(() => 
    Array(GRID_SIZE).fill(null).map(() => ({
      hasBomb: false,
      isRevealed: false,
      isFlagged: false,
      adjacentBombs: 0,
    }))
  );
};

const plantBombs = (grid: Grid, initialClick: Position): Grid => {
  let bombsPlaced = 0;
  const newGrid = JSON.parse(JSON.stringify(grid));

  while (bombsPlaced < BOMB_COUNT) {
    const row = Math.floor(Math.random() * GRID_SIZE);
    const col = Math.floor(Math.random() * GRID_SIZE);

    const isInitialClick = row === initialClick.row && col === initialClick.col;
    if (!newGrid[row][col].hasBomb && !isInitialClick) {
      newGrid[row][col].hasBomb = true;
      bombsPlaced++;
    }
  }
  return newGrid;
};

const calculateAdjacentBombs = (grid: Grid): Grid => {
    const newGrid = JSON.parse(JSON.stringify(grid));
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (newGrid[row][col].hasBomb) {
                continue;
            }
            let count = 0;
            for (let r = -1; r <= 1; r++) {
                for (let c = -1; c <= 1; c++) {
                    const newRow = row + r;
                    const newCol = col + c;
                    if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE && newGrid[newRow][newCol].hasBomb) {
                        count++;
                    }
                }
            }
            newGrid[row][col].adjacentBombs = count;
        }
    }
    return newGrid;
};


export default function Game() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [gameStatus, setGameStatus] = useState<GameStatus>('LOBBY');
  const [flagsPlaced, setFlagsPlaced] = useState(0);

  const restartGame = () => {
    setGrid(createEmptyGrid());
    setGameStatus('LOBBY');
    setFlagsPlaced(0);
  };

  const revealCell = (row: number, col: number) => {
    const newGrid = JSON.parse(JSON.stringify(grid));
    const queue: Position[] = [{ row, col }];
    const visited = new Set<string>([`${row},${col}`]);

    while(queue.length > 0) {
        const {row: r, col: c} = queue.shift()!;
        
        if (newGrid[r][c].isFlagged) continue;

        newGrid[r][c].isRevealed = true;
        
        if (newGrid[r][c].adjacentBombs === 0 && !newGrid[r][c].hasBomb) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const newRow = r + dr;
                    const newCol = c + dc;
                    const key = `${newRow},${newCol}`;

                    if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE && !visited.has(key)) {
                        visited.add(key);
                        queue.push({ row: newRow, col: newCol });
                    }
                }
            }
        }
    }
    setGrid(newGrid);
    return newGrid;
  };

  const handleCellClick = (row: number, col: number) => {
    if (gameStatus !== 'PLAYING' && gameStatus !== 'LOBBY') return;

    let currentGrid = grid;
    if (gameStatus === 'LOBBY') {
        let newGrid = plantBombs(grid, { row, col });
        newGrid = calculateAdjacentBombs(newGrid);
        setGrid(newGrid);
        currentGrid = newGrid;
        setGameStatus('PLAYING');
    }

    if (currentGrid[row][col].isFlagged || currentGrid[row][col].isRevealed) {
        return;
    }

    if (currentGrid[row][col].hasBomb) {
        setGameStatus('LOST');
        // reveal all bombs
        const newGrid = JSON.parse(JSON.stringify(currentGrid));
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (newGrid[r][c].hasBomb) {
                    newGrid[r][c].isRevealed = true;
                }
            }
        }
        setGrid(newGrid);
        return;
    }

    const newGrid = revealCell(row, col);

    // Check for win condition
    const nonBombCells = GRID_SIZE * GRID_SIZE - BOMB_COUNT;
    const revealedCount = newGrid.flat().filter(cell => cell.isRevealed && !cell.hasBomb).length;
    if (revealedCount === nonBombCells) {
      setGameStatus('WON');
    }
  };

  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (gameStatus !== 'PLAYING') return;
    
    const newGrid = [...grid];
    const cell = newGrid[row][col];

    if(cell.isRevealed) return;

    if (cell.isFlagged) {
        cell.isFlagged = false;
        setFlagsPlaced(f => f - 1);
    } else if (flagsPlaced < BOMB_COUNT) {
        cell.isFlagged = true;
        setFlagsPlaced(f => f + 1);
    }
    setGrid(newGrid);
  }

  const getCellContent = (cell: Cell) => {
    if (cell.isFlagged) return <Flag className="w-6 h-6" />;
    if (!cell.isRevealed) return null;
    if (cell.hasBomb) return <Bomb className="w-6 h-6 text-destructive" />;
    if (cell.adjacentBombs > 0) {
        const colors = ['text-blue-500', 'text-green-500', 'text-red-500', 'text-blue-800', 'text-red-800', 'text-green-800', 'text-black', 'text-gray-500'];
        return <span className={cn('font-bold text-xl', colors[cell.adjacentBombs -1])}>{cell.adjacentBombs}</span>;
    }
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-4xl font-bold font-headline">BlastGrid</h1>
      <Card className="p-4 bg-muted/50">
        <CardContent className="flex justify-between items-center p-0 gap-8">
            <div className="flex items-center gap-2 font-bold text-xl">
                <Bomb /> {BOMB_COUNT - flagsPlaced}
            </div>
            <Button size="icon" variant="ghost" onClick={restartGame}>
                <RotateCcw />
            </Button>
        </CardContent>
      </Card>
      <div className="bg-card p-2 rounded-lg border-4 border-muted shadow-lg">
        {grid.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((cell, colIndex) => (
              <div
                key={colIndex}
                className={cn(
                    "w-10 h-10 border flex items-center justify-center cursor-pointer transition-colors",
                    cell.isRevealed ? "bg-muted" : "bg-card hover:bg-muted/50",
                    cell.isRevealed && cell.hasBomb && "bg-red-500/50"
                )}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                onContextMenu={(e) => handleRightClick(e, rowIndex, colIndex)}
              >
                {getCellContent(cell)}
              </div>
            ))}
          </div>
        ))}
      </div>

       <AlertDialog open={gameStatus === 'WON' || gameStatus === 'LOST'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-3xl font-bold text-center">
                        {gameStatus === 'WON' ? 'You Win!' : 'Game Over'}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-center text-lg">
                        {gameStatus === 'WON' ? 'You cleared the board successfully.' : 'You clicked on a bomb!'}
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
