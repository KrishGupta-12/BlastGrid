
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  CellType,
  type Grid,
  type Player,
  type Enemy,
  type Projectile,
  type ExperienceOrb,
  GameStatus,
  Upgrade,
  Position,
} from "@/lib/types";
import {
  PlayerIcon,
  EnemyIcon,
} from "@/components/icons";
import { cn, formatTime } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Star, Zap, ChevronsUp, ShieldAlert, ZapIcon } from "lucide-react";
import { GameOverDialog } from "@/components/game-over-dialog";
import { HowToPlayDialog } from "@/components/how-to-play-dialog";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Progress } from "@/components/ui/progress";

const ARENA_WIDTH = 800;
const ARENA_HEIGHT = 600;
const PLAYER_MOVE_SPEED = 200; // pixels per second

const INITIAL_PLAYER_STATE: Player = {
  position: { x: ARENA_WIDTH / 2, y: ARENA_HEIGHT / 2 },
  speed: PLAYER_MOVE_SPEED,
  lives: 3,
  isAlive: true,
  level: 1,
  xp: 0,
  attackSpeed: 1.5, // attacks per second
  attackDamage: 10,
  projectileSpeed: 300, // pixels per second
};

const XP_PER_LEVEL = [0, 100, 250, 500, 800, 1200, 1700, 2300, 3000, 4000]; // XP needed to reach next level

const UPGRADES: Upgrade[] = [
    { id: 'attack-speed', title: 'Increased Fire Rate', description: 'Shoot 25% faster.', apply: p => ({...p, attackSpeed: p.attackSpeed * 1.25}) },
    { id: 'attack-damage', title: 'Sharper Projectiles', description: 'Deal 20% more damage.', apply: p => ({...p, attackDamage: p.attackDamage * 1.2 }) },
    { id: 'projectile-speed', title: 'Faster Bullets', description: 'Projectiles travel 30% faster.', apply: p => ({...p, projectileSpeed: p.projectileSpeed * 1.3 }) },
    { id: 'player-speed', title: 'Swift Movement', description: 'Move 15% faster.', apply: p => ({...p, speed: p.speed * 1.15 }) },
];


async function saveScore(db: any, userId: string, score: number, level: number) {
  if (!db || !userId) return;
  const scoresCol = collection(db, "scores");
  
  const scoreData = {
      userId: userId,
      totalScore: score,
      level,
      createdAt: serverTimestamp(),
  };

  addDocumentNonBlocking(scoresCol, scoreData);
}

export default function Game() {
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER_STATE);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [orbs, setOrbs] = useState<ExperienceOrb[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>("LOBBY");
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [survivalTime, setSurvivalTime] = useState(0);
  const [lastAttackTime, setLastAttackTime] = useState(0);
  const [availableUpgrades, setAvailableUpgrades] = useState<Upgrade[]>([]);

  const { auth, firestore, user, isUserLoading } = useFirebase();

  // Keyboard state
  const [keys, setKeys] = useState<Record<string, boolean>>({});

  const xpToNextLevel = useMemo(() => XP_PER_LEVEL[player.level] ?? Infinity, [player.level]);
  const currentLevelXp = useMemo(() => XP_PER_LEVEL[player.level-1] ?? 0, [player.level]);

  const startGame = useCallback(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
    setPlayer(INITIAL_PLAYER_STATE);
    setEnemies([]);
    setProjectiles([]);
    setOrbs([]);
    setSurvivalTime(0);
    setGameStatus("PLAYING");
  }, [user, isUserLoading, auth]);

  const handleGameOver = useCallback(() => {
    setGameStatus("GAME_OVER");
    if (user && survivalTime > 0) {
      saveScore(firestore, user.uid, survivalTime, player.level);
    }
  }, [user, survivalTime, player.level, firestore]);

  const chooseUpgrade = (upgrade: Upgrade) => {
    setPlayer(prev => upgrade.apply(prev));
    setGameStatus('PLAYING');
  }

  const getThreeRandomUpgrades = () => {
    const shuffled = [...UPGRADES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  }

  const findNearestEnemy = (pos: Position, maxDist: number = Infinity): Enemy | null => {
      let nearest: Enemy | null = null;
      let minDistance = maxDist;
      enemies.forEach(enemy => {
          const dx = enemy.position.x - pos.x;
          const dy = enemy.position.y - pos.y;
          const distance = Math.sqrt(dx*dx + dy*dy);
          if (distance < minDistance) {
              minDistance = distance;
              nearest = enemy;
          }
      });
      return nearest;
  }

  // Main game loop
  useEffect(() => {
    if (gameStatus !== "PLAYING") return;
    
    let lastTime = performance.now();

    const gameLoop = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000; // seconds
      lastTime = currentTime;

      // Update survival time
      setSurvivalTime(t => t + deltaTime);

      // Player Movement
      setPlayer(p => {
        if (!p.isAlive) return p;
        let dx = 0;
        let dy = 0;
        if (keys['ArrowUp'] || keys['w']) dy -= 1;
        if (keys['ArrowDown'] || keys['s']) dy += 1;
        if (keys['ArrowLeft'] || keys['a']) dx -= 1;
        if (keys['ArrowRight'] || keys['d']) dx += 1;

        if (dx !== 0 || dy !== 0) {
          const magnitude = Math.sqrt(dx * dx + dy * dy);
          const moveX = (dx / magnitude) * p.speed * deltaTime;
          const moveY = (dy / magnitude) * p.speed * deltaTime;
          
          return {
            ...p,
            position: {
              x: Math.max(10, Math.min(ARENA_WIDTH - 10, p.position.x + moveX)),
              y: Math.max(10, Math.min(ARENA_HEIGHT - 10, p.position.y + moveY)),
            }
          };
        }
        return p;
      });

      // Player Attack
      if (currentTime - lastAttackTime > 1000 / player.attackSpeed) {
        const nearestEnemy = findNearestEnemy(player.position);
        if (nearestEnemy) {
          const dx = nearestEnemy.position.x - player.position.x;
          const dy = nearestEnemy.position.y - player.position.y;
          const magnitude = Math.sqrt(dx * dx + dy * dy);
          const velocity = { x: (dx/magnitude) * player.projectileSpeed, y: (dy/magnitude) * player.projectileSpeed };
          
          setProjectiles(projs => [...projs, {
            id: `proj-${currentTime}`,
            position: {...player.position},
            velocity,
            damage: player.attackDamage
          }]);
          setLastAttackTime(currentTime);
        }
      }

      // Enemy Spawning
      if (Math.random() < 0.005 + survivalTime / 2000) { // Slower spawn rate increase
          const side = Math.floor(Math.random() * 4);
          let position;
          switch(side) {
              case 0: position = { x: Math.random() * ARENA_WIDTH, y: -20 }; break; // Top
              case 1: position = { x: ARENA_WIDTH + 20, y: Math.random() * ARENA_HEIGHT }; break; // Right
              case 2: position = { x: Math.random() * ARENA_WIDTH, y: ARENA_HEIGHT + 20 }; break; // Bottom
              default: position = { x: -20, y: Math.random() * ARENA_HEIGHT }; break; // Left
          }
          const health = 20 + Math.floor(survivalTime / 15); // Slower health scaling
          const newEnemyId = `enemy-${currentTime}-${Math.random()}`;
          setEnemies(e => [...e, {id: newEnemyId, position, isAlive: true, health }]);
      }
      
      // Update Projectiles & Check Collision
      let hitEnemies: Record<string, number> = {};
      setProjectiles(projs => projs.filter(p => {
        p.position.x += p.velocity.x * deltaTime;
        p.position.y += p.velocity.y * deltaTime;

        const hitEnemy = enemies.find(e => {
            const dist = Math.hypot(p.position.x - e.position.x, p.position.y - e.position.y);
            return e.isAlive && dist < 15;
        });

        if (hitEnemy) {
            hitEnemies[hitEnemy.id] = (hitEnemies[hitEnemy.id] || 0) + p.damage;
            return false;
        }

        return p.position.x > -10 && p.position.x < ARENA_WIDTH + 10 && p.position.y > -10 && p.position.y < ARENA_HEIGHT + 10;
      }));

      // Update Enemies
      let newOrbs: ExperienceOrb[] = [];
      setEnemies(es => es.map(e => {
          if (!e.isAlive) return e;
          if (hitEnemies[e.id]) {
              e.health -= hitEnemies[e.id];
              if (e.health <= 0) {
                  e.isAlive = false;
                  newOrbs.push({ id: `orb-${currentTime}-${e.id}`, position: e.position, value: 10 });
                  return e;
              }
          }

          // Move towards player
          const dx = player.position.x - e.position.x;
          const dy = player.position.y - e.position.y;
          const dist = Math.hypot(dx, dy);
          const enemySpeed = 40 + survivalTime / 12; // Slower speed scaling
          if (dist > 1) {
              e.position.x += (dx / dist) * enemySpeed * deltaTime;
              e.position.y += (dy / dist) * enemySpeed * deltaTime;
          }

          // Check player collision
          if (dist < 20 && player.isAlive) {
            setPlayer(p => {
              if (!p.isAlive) return p;
              const newLives = p.lives -1;
              if (newLives <= 0) handleGameOver();
              return {...p, lives: newLives, isAlive: newLives > 0, position: INITIAL_PLAYER_STATE.position };
            });
          }
          return e;
      }).filter(e => e.isAlive || Date.now() - currentTime < 500)); // Keep dead enemies for a moment for effects
      
      if(newOrbs.length > 0) setOrbs(os => [...os, ...newOrbs]);

      // Collect Orbs
      setOrbs(orbs => orbs.filter(orb => {
          const dist = Math.hypot(player.position.x - orb.position.x, player.position.y - orb.position.y);
          if (dist < 25) {
              setPlayer(p => {
                  const newXp = p.xp + orb.value;
                  const xpNeeded = XP_PER_LEVEL[p.level] ?? Infinity;
                  if (newXp >= xpNeeded) {
                    setAvailableUpgrades(getThreeRandomUpgrades());
                    setGameStatus('LEVEL_UP');
                    return {...p, level: p.level + 1, xp: newXp };
                  }
                  return {...p, xp: newXp};
              });
              return false;
          }
          // Magnetism effect
          if(dist < 80) {
              const dx = player.position.x - orb.position.x;
              const dy = player.position.y - orb.position.y;
              orb.position.x += (dx/dist) * 200 * deltaTime;
              orb.position.y += (dy/dist) * 200 * deltaTime;
          }
          return true;
      }));

      if(gameStatus === "PLAYING") requestAnimationFrame(gameLoop);
    };

    const animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);

  }, [gameStatus, keys, player, lastAttackTime, survivalTime, handleGameOver]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => setKeys(prev => ({...prev, [e.key]: true}));
    const handleKeyUp = (e: KeyboardEvent) => setKeys(prev => ({...prev, [e.key]: false}));
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    }
  }, []);

  const renderContent = () => {
    switch (gameStatus) {
      case 'LOBBY':
        return (
          <div className="text-center absolute inset-0 flex flex-col justify-center items-center bg-background/80">
              <h1 className="text-4xl font-bold mb-8">Ready to Survive?</h1>
              <div className="flex gap-4 justify-center">
                  <Button size="lg" onClick={startGame} disabled={isUserLoading}>
                    {isUserLoading ? "Loading..." : "Start Game"}
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => setIsHowToPlayOpen(true)}>How to Play</Button>
              </div>
              <HowToPlayDialog isOpen={isHowToPlayOpen} onOpenChange={setIsHowToPlayOpen} />
          </div>
        );
      case 'LEVEL_UP':
        return (
          <div className="absolute inset-0 bg-background/90 z-20 flex flex-col items-center justify-center">
            <h2 className="text-4xl font-bold mb-2 text-primary">Level Up!</h2>
            <p className="text-muted-foreground mb-8">Choose your upgrade:</p>
            <div className="flex flex-col md:flex-row gap-4">
              {availableUpgrades.map(upgrade => (
                <Card key={upgrade.id} className="w-64 hover:border-primary cursor-pointer transition-all" onClick={() => chooseUpgrade(upgrade)}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           {upgrade.id.includes('attack') && <Zap className="text-accent"/>}
                           {upgrade.id.includes('speed') && <ZapIcon className="text-accent"/>}
                           {upgrade.title}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{upgrade.description}</p>
                    </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case 'GAME_OVER':
        return <GameOverDialog isOpen={true} score={survivalTime} onRestart={startGame} />;
      default:
        return null;
    }
  }


  return (
    <div className="flex flex-col items-center gap-4">
        <Card className="p-4 w-full max-w-lg">
            <CardContent className="flex justify-between items-center p-0">
                <div className="font-bold text-xl tabular-nums">Time: {formatTime(survivalTime)}</div>
                <div className="flex items-center gap-2 font-bold text-xl">
                    <Heart className="text-red-500"/> {player.lives}
                </div>
            </CardContent>
             <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-sm font-medium">
                    <span className="flex items-center gap-1"><ChevronsUp className="w-4 h-4" /> Level {player.level}</span>
                    <span>{Math.floor(player.xp)} / {xpToNextLevel} XP</span>
                </div>
                <Progress value={((player.xp - currentLevelXp) / (xpToNextLevel - currentLevelXp)) * 100} />
            </div>
        </Card>

        <div
            className="relative bg-grid-pattern border-2 border-primary shadow-lg overflow-hidden"
            style={{
                width: ARENA_WIDTH,
                height: ARENA_HEIGHT,
                background: 'hsl(var(--background))',
                '--grid-color': 'hsl(var(--border))',
                '--grid-size': '40px'
            } as React.CSSProperties}
        >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--grid-color)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-color)_1px,transparent_1px)] bg-[size:var(--grid-size)_var(--grid-size)] [mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,#000_70%,transparent_100%)]"></div>

            {player.isAlive && <PlayerIcon style={{ left: player.position.x, top: player.position.y, transform: 'translate(-50%, -50%)', width: 24, height: 24 }} className="absolute text-primary" />}
            
            {enemies.map(enemy => enemy.isAlive && <EnemyIcon key={enemy.id} style={{ left: enemy.position.x, top: enemy.position.y, transform: 'translate(-50%, -50%)', width: 24, height: 24 }} className="absolute text-red-500" />)}

            {projectiles.map(p => (
                <div key={p.id} className="absolute rounded-full bg-accent" style={{ left: p.position.x, top: p.positiony, transform: 'translate(-50%, -50%)', width: 8, height: 8 }}></div>
            ))}
            
             {orbs.map(orb => (
                <div key={orb.id} className="absolute rounded-full bg-green-400 shadow-lg" style={{ left: orb.position.x, top: orb.position.y, transform: 'translate(-50%, -50%)', width: 10, height: 10, transition: 'all 0.2s linear' }}></div>
            ))}

            {renderContent()}
        </div>
    </div>
  );
}

    