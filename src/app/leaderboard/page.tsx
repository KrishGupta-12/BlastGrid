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

// Mock data for the leaderboard
const leaderboardData = [
  { rank: 1, name: "PixelAvenger", score: 15400, level: 5 },
  { rank: 2, name: "GridRunner", score: 14200, level: 5 },
  { rank: 3, name: "BomberQueen", score: 13950, level: 4 },
  { rank: 4, name: "Explodo", score: 12100, level: 4 },
  { rank: 5, name: "8BitHero", score: 11500, level: 4 },
  { rank: 6, name: "RetroGamer", score: 10800, level: 3 },
  { rank: 7, name: "MazeMaster", score: 9500, level: 3 },
  { rank: 8, name: "ChainReaction", score: 8750, level: 3 },
  { rank: 9, name: "PlayerOne", score: 7600, level: 2 },
  { rank: 10, name: "NoobSlayer", score: 6400, level: 2 },
];


export default function LeaderboardPage() {
  return (
    <div className="container mx-auto py-10 px-4">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold font-headline tracking-tight">Global Leaderboard</h1>
        <p className="text-xl text-muted-foreground mt-2">See who is the ultimate BlastGrid champion!</p>
      </div>

      <Card className="max-w-4xl mx-auto shadow-lg">
        <CardHeader className="flex flex-row items-center gap-4">
          <Trophy className="w-8 h-8 text-yellow-500" />
          <CardTitle className="text-2xl">Top 10 Players</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px] text-center">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboardData.map((player) => (
                <TableRow key={player.rank} className="font-medium">
                  <TableCell className="text-center text-lg">{player.rank}</TableCell>
                  <TableCell className="text-lg">{player.name}</TableCell>
                  <TableCell className="text-right text-lg">{player.score.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-lg">{player.level}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
