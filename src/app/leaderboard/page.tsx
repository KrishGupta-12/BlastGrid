"use client";

import { useMemo, useState } from 'react';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where, limit } from 'firebase/firestore';
import { Trophy, Timer, User as UserIcon } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatTime } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'MASTER';

const difficulties: Difficulty[] = ['EASY', 'MEDIUM', 'HARD', 'MASTER'];

type LeaderboardEntry = {
  id: string;
  username: string;
  score: number;
  difficulty: Difficulty;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

function LeaderboardTable({ difficulty }: { difficulty: Difficulty }) {
  const { firestore } = useFirebase();

  const leaderboardQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'leaderboard'),
      where('difficulty', '==', difficulty),
      orderBy('score', 'asc'),
      limit(10)
    );
  }, [firestore, difficulty]);

  const { data: scores, isLoading } = useCollection<LeaderboardEntry>(leaderboardQuery);

  return (
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]">Rank</TableHead>
            <TableHead>Player</TableHead>
            <TableHead className="text-right">Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-5 w-5" /></TableCell>
              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
              <TableCell className="text-right"><Skeleton className="h-5 w-12" /></TableCell>
            </TableRow>
          ))}
          {scores && scores.map((entry, index) => (
            <TableRow key={entry.id}>
              <TableCell className="font-medium">{index + 1}</TableCell>
              <TableCell>{entry.username}</TableCell>
              <TableCell className="text-right font-mono">{formatTime(entry.score)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
       {!isLoading && scores?.length === 0 && (
          <p className="text-center text-muted-foreground pt-8">No scores yet for this difficulty. Be the first!</p>
       )}
    </CardContent>
  );
}


export default function LeaderboardPage() {
    const [difficulty, setDifficulty] = useState<Difficulty>('EASY');

  return (
    <div className="container mx-auto py-10 px-4">
      <Card className="max-w-4xl mx-auto border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Trophy className="w-10 h-10 text-primary" />
            <div>
              <CardTitle className="text-3xl">Global Leaderboard</CardTitle>
              <CardDescription>
                See who is the fastest grid cleaner in the world.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Tabs defaultValue="EASY" onValueChange={(value) => setDifficulty(value as Difficulty)} className="w-full">
            <div className="px-6">
             <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="EASY">Easy</TabsTrigger>
                <TabsTrigger value="MEDIUM">Medium</TabsTrigger>
                <TabsTrigger value="HARD">Hard</TabsTrigger>GDP
                <TabsTrigger value="MASTER">Master</TabsTrigger>
             </TabsList>
            </div>
            {difficulties.map(d => (
                 <TabsContent key={d} value={d}>
                    <LeaderboardTable difficulty={d} />
                </TabsContent>
            ))}
        </Tabs>
      </Card>
    </div>
  );
}
