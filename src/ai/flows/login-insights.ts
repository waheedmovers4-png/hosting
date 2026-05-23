
'use server';
/**
 * @fileOverview Provides an AI-powered personalized summary of account status or upcoming travel logistics for logged-in users.
 *
 * - loginInsights - A function that generates a personalized login insight summary.
 * - LoginInsightsInput - The input type for the loginInsights function.
 * - LoginInsightsOutput - The return type for the loginInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LoginInsightsInputSchema = z.object({
  username: z.string().describe('The username of the logged-in user.'),
  recentActivity: z
    .string()
    .optional()
    .describe('A brief description of the user\'s recent account activity.'),
  upcomingTrips: z
    .string()
    .optional()
    .describe('A brief description of the user\'s upcoming travel logistics.'),
});
export type LoginInsightsInput = z.infer<typeof LoginInsightsInputSchema>;

const LoginInsightsOutputSchema = z.object({
  summary: z.string().describe('A brief, personalized summary of account status or upcoming travel logistics.'),
});
export type LoginInsightsOutput = z.infer<typeof LoginInsightsOutputSchema>;

export async function loginInsights(input: LoginInsightsInput): Promise<LoginInsightsOutput> {
  try {
    return await loginInsightsFlow(input);
  } catch (error) {
    console.error("Genkit Flow Error:", error);
    return {
      summary: `Welcome back, ${input.username}. All cargo operations are running smoothly.`
    };
  }
}

const prompt = ai.definePrompt({
  name: 'loginInsightsPrompt',
  input: {schema: LoginInsightsInputSchema},
  output: {schema: LoginInsightsOutputSchema},
  prompt: `You are an AI assistant for cargo portal, a logistics portal. Your task is to provide a brief and personalized summary of the user's account status or upcoming travel logistics.

User: {{{username}}}

{{#if recentActivity}}
Recent Activity: {{{recentActivity}}}
{{/if}}

{{#if upcomingTrips}}
Upcoming Trips: {{{upcomingTrips}}}
{{/if}}

Please provide a concise summary that is welcoming and informative, relevant to their recent activities or future plans. If no specific activity or trips are provided, give a general welcome.`,
});

const loginInsightsFlow = ai.defineFlow(
  {
    name: 'loginInsightsFlow',
    inputSchema: LoginInsightsInputSchema,
    outputSchema: LoginInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
