'use server';

/**
 * @fileOverview This file defines a Genkit flow for adaptive enemy AI in a Bomberman-style game.
 *
 * The flow takes the current game state as input and returns the AI's next move for each enemy.
 * - `getEnemyMoves` -  A function that handles the adaptive enemy AI logic.
 * - `AdaptiveEnemyAIInput` - The input type for the getEnemyMoves function.
 * - `AdaptiveEnemyAIOutput` - The return type for the getEnemyMoves function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptiveEnemyAIInputSchema = z.object({
  playerLocation: z.object({
    x: z.number().describe('The x-coordinate of the player.'),
    y: z.number().describe('The y-coordinate of the player.'),
  }).describe('The current location of the player on the grid.'),
  enemyLocations: z.array(
    z.object({
      id: z.string().describe('The unique identifier of the enemy.'),
      x: z.number().describe('The x-coordinate of the enemy.'),
      y: z.number().describe('The y-coordinate of the enemy.'),
    }).describe('The location of an enemy on the grid.')
  ).describe('An array of enemy locations.'),
  gridSize: z.object({
    width: z.number().describe('The width of the game grid.'),
    height: z.number().describe('The height of the game grid.'),
  }).describe('The dimensions of the game grid.'),
  obstacleLocations: z.array(
    z.object({
      x: z.number().describe('The x-coordinate of the obstacle.'),
      y: z.number().describe('The y-coordinate of the obstacle.'),
    }).describe('The location of an obstacle on the grid.')
  ).describe('An array of obstacle locations.'),
});
export type AdaptiveEnemyAIInput = z.infer<typeof AdaptiveEnemyAIInputSchema>;

const AdaptiveEnemyAIOutputSchema = z.array(
  z.object({
    id: z.string().describe('The unique identifier of the enemy.'),
    nextMove: z.object({
      x: z.number().describe('The x-coordinate of the next move.'),
      y: z.number().describe('The y-coordinate of the next move.'),
    }).describe('The next move for the enemy.'),
  }).describe('The next move for a single enemy.')
);
export type AdaptiveEnemyAIOutput = z.infer<typeof AdaptiveEnemyAIOutputSchema>;

export async function getEnemyMoves(input: AdaptiveEnemyAIInput): Promise<AdaptiveEnemyAIOutput> {
  return adaptiveEnemyAIFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adaptiveEnemyAIPrompt',
  input: {schema: AdaptiveEnemyAIInputSchema},
  output: {schema: AdaptiveEnemyAIOutputSchema},
  prompt: `You are the AI director for a Bomberman-style game. Given the current game state, determine the next move for each enemy.

Game State:
Player Location: ({{playerLocation.x}}, {{playerLocation.y}})
Grid Size: ({{gridSize.width}}, {{gridSize.height}})
Obstacle Locations: {{#each obstacleLocations}} ({{x}}, {{y}}){{#unless @last}},{{/unless}}{{/each}}

Enemy Locations:
{{#each enemyLocations}}
  Enemy ID: {{id}}, Location: ({{x}}, {{y}})
{{/each}}

Instructions:
1.  Each enemy should try to move closer to the player.
2.  Enemies cannot move through obstacles.
3.  Enemies cannot move outside the grid boundaries.
4.  If an enemy is adjacent to the player, it should not move.
5.  Enemies should choose a valid move that minimizes the distance to the player, taking obstacles into account.
6. Respond with a json array of each enemy's next move, following the output schema.

Output:`, // Ensure output is valid JSON
});

const adaptiveEnemyAIFlow = ai.defineFlow(
  {
    name: 'adaptiveEnemyAIFlow',
    inputSchema: AdaptiveEnemyAIInputSchema,
    outputSchema: AdaptiveEnemyAIOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
