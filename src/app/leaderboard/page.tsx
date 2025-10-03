"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy } from "lucide-react";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime } from "@/lib/utils";

type Score = {
  userId: string;
  totalScore: number; // This is time survived in seconds
  level: number;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

export default function LeaderboardPage() {
  const { firestore } = useFirebase();

  const scoresQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, "scores"),
      orderBy("totalScore", "desc"),
      limit(10)
    );
  }, [firestore]);

  const { data: scores, isLoading } = useCollection<Score>(scoresQuery);

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold font-headline tracking-tight">
          Global Leaderboard
        </h1>
        <p className="text-xl text-muted-foreground mt-2">
          Who can survive the longest against the horde?
        </p>
      </div>

      <Card className="max-w-4xl mx-auto shadow-lg">
        <CardHeader className="flex flex-row items-center gap-4">
          <Trophy className="w-8 h-8 text-yellow-500" />
          <CardTitle className="text-2xl">Top 10 Survivors</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px] text-center">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-center">Level Reached</TableHead>
                <TableHead className="text-right">Time Survived</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-center">
                      <Skeleton className="h-6 w-6 mx-auto rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-3/4" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Skeleton className="h-6 w-1/2 mx-auto" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-6 w-1/2 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading && scores && scores.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No scores submitted yet. Be the first survivor!
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && scores?.map((score, index) => (
                <TableRow key={score.id} className="font-medium">
                  <TableCell className="text-center text-lg">{index + 1}</TableCell>
                  <TableCell className="text-lg truncate max-w-[150px]">{`Player ${score.userId.substring(0, 6)}`}</TableCell>
                  <TableCell className="text-center text-lg">{score.level}</TableCell>
                  <TableCell className="text-right text-lg tabular-nums">
                    {formatTime(score.totalScore)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
