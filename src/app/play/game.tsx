"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { levels } from "@/lib/levels";
import {
  CellType,
  type Grid,
  type Player,
  type Enemy,
  type Bomb,
  type Position,
  type Explosion,
  GameStatus,
} from "@/lib/types";
import {
  BombPixelIcon,
  ExplosionPixelIcon,
  HardObstacleIcon,
  PlayerIcon,
  EnemyIcon,
  PowerupBombRadiusIcon,
  PowerupSpeedIcon,
  SoftObstacleIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, BombIcon as BombIconLucide, Shield, Zap } from "lucide-react";
import { GameOverDialog } from "@/components/game-over-dialog";
import { getEnemyMoves } from "@/ai/flows/adaptive-enemy-ai";
import type { AdaptiveEnemyAIInput } from "@/ai/flows/adaptive-enemy-ai";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { HowToPlayDialog } from "@/components/how-to-play-dialog";
import { useFirebase } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { collection, serverTimestamp, addDoc, Firestore } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const CELL_SIZE = 40; // in pixels
const BOMB_TIMER = 3000; // 3 seconds
const EXPLOSION_TIMER = 500; // 0.5 seconds
const PLAYER_MOVE_COOLDOWN = 150; // ms
const ENEMY_MOVE_INTERVAL = 750; // ms
const AI_THINK_INTERVAL = 2000; // ms

const INITIAL_PLAYER_STATE: Player = {
  position: { x: 1, y: 1 },
  speed: 1,
  bombRadius: 1,
  hasRemoteDetonation: false,
  lives: 3,
  isAlive: true,
};

async function saveScore(db: Firestore, userId: string, score: number) {
  const scoresCol = collection(db, "scores");
  
  const scoreData = {
      userId: userId,
      totalScore: score,
      createdAt: serverTimestamp(),
      enemiesDefeated: 0,
      obstaclesDestroyed: 0,
      timeSurvived: 0,
      matchId: "match-" + Date.now(), // Simplified matchId
  };

  // We are not awaiting this promise to avoid blocking UI rendering
  addDocumentNonBlocking(scoresCol, scoreData);
}

export default function Game() {
  const [level, setLevel] = useState(0);
  const [grid, setGrid] = useState<Grid>(() => JSON.parse(JSON.stringify(levels[level])));
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER_STATE);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [bombs, setBombs] = useState<Bomb[]>([]);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const [score, setScore] = useState(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>("LOBBY");
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  
  const [lastMoveTime, setLastMoveTime] = useState(0);
  const [lastEnemyMoveTime, setLastEnemyMoveTime] = useState(0);
  const [lastAiThinkTime, setLastAiThinkTime] = useState(0);

  const { toast } = useToast();
  const { auth, firestore, user, isUserLoading } = useFirebase();


  const gridWidth = useMemo(() => grid[0]?.length || 0, [grid]);
  const gridHeight = useMemo(() => grid.length || 0, [grid]);

  const setupLevel = useCallback((levelIndex: number) => {
    const newGrid = JSON.parse(JSON.stringify(levels[levelIndex]));
    setGrid(newGrid);
    setPlayer({ ...INITIAL_PLAYER_STATE, position: {x: 1, y: 1} });
    const newEnemies: Enemy[] = [];
    if (levelIndex === 0) {
      newEnemies.push({ id: "e1", position: { x: gridWidth - 2, y: gridHeight - 2 }, isAlive: true });
      newEnemies.push({ id: "e2", position: { x: gridWidth - 2, y: 1 }, isAlive: true });
    } else {
      newEnemies.push({ id: "e1", position: { x: gridWidth - 2, y: gridHeight - 2 }, isAlive: true });
      newEnemies.push({ id: "e2", position: { x: 1, y: gridHeight - 2 }, isAlive: true });
      newEnemies.push({ id: "e3", position: { x: gridWidth - 2, y: 1 }, isAlive: true });
    }
    setEnemies(newEnemies);
    setBombs([]);
    setExplosions([]);
    setGameStatus("PLAYING");
  }, [gridWidth, gridHeight]);

  const startGame = () => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
      toast({title: "Signing in...", description: "Signing in anonymously to save your score."});
    }
    setLevel(0);
    setScore(0);
    setupLevel(0);
  };
  
  const restartGame = () => {
    setScore(0);
    setupLevel(level);
  }

  const isWalkable = useCallback((x: number, y: number) => {
    if (x < 0 || y < 0 || x >= gridWidth || y >= gridHeight) return false;
    const cell = grid[y][x];
    const isObstacle = cell === CellType.HARD_OBSTACLE || cell === CellType.SOFT_OBSTACLE || cell === CellType.BOMB;
    return !isObstacle;
  }, [grid, gridWidth, gridHeight]);

  const handlePlayerMove = useCallback((dx: number, dy: number) => {
    if (gameStatus !== "PLAYING" || !player.isAlive) return;

    const now = Date.now();
    if (now - lastMoveTime < PLAYER_MOVE_COOLDOWN / player.speed) return;
    
    const { x, y } = player.position;
    const newX = x + dx;
    const newY = y + dy;

    if (isWalkable(newX, newY)) {
      const newPlayer = { ...player, position: { x: newX, y: newY } };
      
      const cell = grid[newY][newX];
      if (cell >= CellType.POWERUP_BOMB_RADIUS) {
        if (cell === CellType.POWERUP_BOMB_RADIUS) {
            newPlayer.bombRadius++;
            toast({ title: "Power-up!", description: "Bigger bombs!"});
        }
        if (cell === CellType.POWERUP_SPEED) {
            newPlayer.speed = Math.min(newPlayer.speed + 0.5, 3);
            toast({ title: "Power-up!", description: "Speed boost!"});
        }
        const newGrid = grid.map(row => [...row]);
        newGrid[newY][newX] = CellType.EMPTY;
        setGrid(newGrid);
      }
      setPlayer(newPlayer);
      setLastMoveTime(now);
    }
  }, [player, grid, gameStatus, isWalkable, lastMoveTime, toast]);

  const plantBomb = useCallback(() => {
    if (gameStatus !== "PLAYING" || !player.isAlive) return;
    
    const { x, y } = player.position;
    if (bombs.find(b => b.position.x === x && b.position.y === y)) return;

    setBombs(prev => [...prev, {
      id: Date.now(),
      position: { x, y },
      radius: player.bombRadius,
      timer: BOMB_TIMER,
    }]);
  }, [player, bombs, gameStatus]);
  
  const handleGameOver = useCallback(() => {
    setGameStatus("GAME_OVER");
    if (user && score > 0) {
      saveScore(firestore, user.uid, score);
      toast({
        title: "Score Submitted!",
        description: "Your score has been saved to the leaderboard.",
      });
    }
  }, [user, score, firestore, toast]);


  // Game loop
  useEffect(() => {
    if (gameStatus !== 'PLAYING') return;

    const gameInterval = setInterval(() => {
      const now = Date.now();
      
      // Update bombs and trigger explosions
      let newExplosions: Explosion[] = [];
      let explodedBombsIds: number[] = [];
      let newGrid = grid.map(row => [...row]);
      let playerKilled = false;
      let killedEnemies: string[] = [];
      
      setBombs(prev => prev.map(bomb => ({ ...bomb, timer: bomb.timer - 100 })).filter(bomb => {
        if (bomb.timer <= 0) {
          explodedBombsIds.push(bomb.id);
          const explosionId = Date.now() + Math.random();
          newExplosions.push({ id: explosionId, position: bomb.position, timer: EXPLOSION_TIMER });
          
          const directions = [{x:0,y:0}, {x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}];
          for (const dir of directions) {
            for (let i = (dir.x === 0 && dir.y === 0 ? 0 : 1); i <= bomb.radius; i++) {
              const ex = bomb.position.x + dir.x * i;
              const ey = bomb.position.y + dir.y * i;
              
              if (ex < 0 || ex >= gridWidth || ey < 0 || ey >= gridHeight) break;
              if (grid[ey][ex] === CellType.HARD_OBSTACLE) break;

              newExplosions.push({ id: explosionId + ex + ey, position: {x: ex, y: ey}, timer: EXPLOSION_TIMER });

              if (grid[ey][ex] === CellType.SOFT_OBSTACLE) {
                 if (Math.random() > 0.7) { // 30% chance to spawn power-up
                  newGrid[ey][ex] = Math.random() > 0.5 ? CellType.POWERUP_BOMB_RADIUS : CellType.POWERUP_SPEED;
                } else {
                  newGrid[ey][ex] = CellType.EMPTY;
                }
                setScore(s => s + 10);
                break;
              }
            }
          }
          return false;
        }
        return true;
      }));

      // Update explosions
      setExplosions(prev => [...prev, ...newExplosions]);

      setExplosions(prev => prev.map(exp => ({ ...exp, timer: exp.timer - 100 })).filter(exp => {
        if (exp.timer > 0) {
            if (player.position.x === exp.position.x && player.position.y === exp.position.y) playerKilled = true;
            enemies.forEach(enemy => {
                if(enemy.position.x === exp.position.x && enemy.position.y === exp.position.y) {
                    if(!killedEnemies.includes(enemy.id)) killedEnemies.push(enemy.id);
                }
            });
        }
        return exp.timer > 0;
      }));
      setGrid(newGrid);

      if (playerKilled && player.isAlive) {
        const newLives = player.lives - 1;
        setPlayer(p => ({...p, lives: newLives, isAlive: newLives > 0}));
        if (newLives <= 0) {
            handleGameOver();
        } else {
            toast({ title: "Ouch!", description: `You have ${newLives} lives left.`, variant: 'destructive'});
        }
      }

      if (killedEnemies.length > 0) {
        setEnemies(prev => prev.filter(e => {
            if (killedEnemies.includes(e.id)) {
                setScore(s => s + 100);
                return false;
            }
            return true;
        }));
      }

      // Enemy Movement
      if (now - lastEnemyMoveTime > ENEMY_MOVE_INTERVAL) {
        setLastEnemyMoveTime(now);
      }

       // Check for player collision with enemies
        enemies.forEach(enemy => {
            if (player.isAlive && enemy.isAlive && player.position.x === enemy.position.x && player.position.y === enemy.position.y) {
                const newLives = player.lives - 1;
                setPlayer(p => ({ ...p, lives: newLives, isAlive: newLives > 0 }));
                 if (newLives <= 0) {
                    handleGameOver();
                } else {
                    toast({ title: "Caught!", description: `You have ${newLives} lives left.`, variant: 'destructive' });
                }
            }
        });
        
        // Check for win condition
        if (enemies.filter(e => e.isAlive).length === 0) {
            const nextLevel = level + 1;
            if (nextLevel < levels.length) {
                setLevel(nextLevel);
                setupLevel(nextLevel);
                toast({title: "Level Cleared!", description: `Get ready for level ${nextLevel + 1}`});
            } else {
                handleGameOver();
                toast({title: "Congratulations!", description: "You beat the game!"});
            }
        }

    }, 100);

    return () => clearInterval(gameInterval);
  }, [gameStatus, grid, player, enemies, lastEnemyMoveTime, level, setupLevel, toast, gridWidth, gridHeight, handleGameOver]);
  
  // AI thinking interval
  useEffect(() => {
    if (gameStatus !== 'PLAYING') return;
    
    const think = async () => {
        if(Date.now() - lastAiThinkTime < AI_THINK_INTERVAL) return;
        setLastAiThinkTime(Date.now());
        
        const livingEnemies = enemies.filter(e => e.isAlive);
        if (livingEnemies.length === 0) return;

        const input: AdaptiveEnemyAIInput = {
            playerLocation: player.position,
            enemyLocations: livingEnemies.map(e => ({id: e.id, x: e.position.x, y: e.position.y})),
            gridSize: { width: gridWidth, height: gridHeight },
            obstacleLocations: [],
        };
        grid.forEach((row, y) => row.forEach((cell, x) => {
            if (cell === CellType.HARD_OBSTACLE || cell === CellType.SOFT_OBSTACLE || bombs.some(b => b.position.x === x && b.position.y === y)) {
                input.obstacleLocations.push({x, y});
            }
        }));

        try {
            const moves = await getEnemyMoves(input);
            setEnemies(currentEnemies => currentEnemies.map(enemy => {
                const move = moves.find(m => m.id === enemy.id);
                if (move) {
                    return {...enemy, position: move.nextMove};
                }
                return enemy;
            }));
        } catch (error) {
            console.error("AI move generation failed:", error);
            toast({title: "AI Error", description: "Enemies are confused!", variant: "destructive"});
        }
    };

    const aiInterval = setInterval(think, AI_THINK_INTERVAL);
    return () => clearInterval(aiInterval);

  }, [gameStatus, player.position, enemies, grid, bombs, gridWidth, gridHeight, lastAiThinkTime, toast]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== "PLAYING") return;
      
      switch (e.key) {
        case "ArrowUp": handlePlayerMove(0, -1); break;
        case "ArrowDown": handlePlayerMove(0, 1); break;
        case "ArrowLeft": handlePlayerMove(-1, 0); break;
        case "ArrowRight": handlePlayerMove(1, 0); break;
        case " ": e.preventDefault(); plantBomb(); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePlayerMove, plantBomb, gameStatus]);


  const renderCellContent = (cell: CellType, x: number, y: number) => {
    const key = `${x}-${y}`;
    const explosion = explosions.find(e => e.position.x === x && e.position.y === y);
    if(explosion) return <ExplosionPixelIcon key={`exp-${key}`} className="w-full h-full text-orange-500 animate-explode" />;
    
    const bomb = bombs.find(b => b.position.x === x && b.position.y === y);
    if(bomb) return <BombPixelIcon key={`bomb-${key}`} className="w-full h-full text-slate-800 animate-pulse-bomb" />;

    switch (cell) {
      case CellType.SOFT_OBSTACLE: return <SoftObstacleIcon key={`soft-${key}`} className="w-full h-full" />;
      case CellType.HARD_OBSTACLE: return <HardObstacleIcon key={`hard-${key}`} className="w-full h-full" />;
      case CellType.POWERUP_BOMB_RADIUS: return <PowerupBombRadiusIcon key={`p-br-${key}`} className="w-full h-full p-1" />;
      case CellType.POWERUP_SPEED: return <PowerupSpeedIcon key={`p-s-${key}`} className="w-full h-full p-1 text-accent" />;
      default: return null;
    }
  };

  if (gameStatus === "LOBBY") {
    return (
        <div className="text-center">
            <h1 className="text-4xl font-bold mb-8">Ready to Blast?</h1>
            <div className="flex gap-4 justify-center">
                <Button size="lg" onClick={startGame} disabled={isUserLoading}>
                  {isUserLoading ? "Loading..." : "Start Game"}
                </Button>
                <Button size="lg" variant="outline" onClick={() => setIsHowToPlayOpen(true)}>How to Play</Button>
            </div>
            <HowToPlayDialog isOpen={isHowToPlayOpen} onOpenChange={setIsHowToPlayOpen} />
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
        <Card className="p-4 w-full max-w-lg">
            <CardContent className="flex justify-between items-center p-0">
                <div className="font-bold text-xl">Score: {score}</div>
                <div className="font-bold text-xl">Level: {level + 1}</div>
                <div className="flex items-center gap-2 font-bold text-xl">
                    <Heart className="text-red-500"/> {player.lives}
                </div>
            </CardContent>
        </Card>

        <div
            className="relative bg-black/5 border border-border"
            style={{
                width: gridWidth * CELL_SIZE,
                height: gridHeight * CELL_SIZE,
            }}
        >
            {grid.map((row, y) => (
            <div key={y} className="flex">
                {row.map((cell, x) => (
                <div
                    key={`${x}-${y}`}
                    className={cn(
                        "flex items-center justify-center",
                        "bg-background",
                    )}
                    style={{ width: CELL_SIZE, height: CELL_SIZE }}
                >
                  {renderCellContent(cell, x, y)}
                </div>
                ))}
            </div>
            ))}

            {player.isAlive && <PlayerIcon style={{ left: player.position.x * CELL_SIZE, top: player.position.y * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE, transition: `all ${PLAYER_MOVE_COOLDOWN/1000}s linear` }} className="absolute p-1" />}
            {enemies.map(enemy => enemy.isAlive && <EnemyIcon key={enemy.id} style={{ left: enemy.position.x * CELL_SIZE, top: enemy.position.y * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE, transition: `all ${ENEMY_MOVE_INTERVAL/1000}s linear` }} className="absolute p-1" />)}
        </div>
        <GameOverDialog isOpen={gameStatus === 'GAME_OVER'} score={score} onRestart={restartGame} />
    </div>
  );
}
