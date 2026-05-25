
'use server';
/**
 * @fileOverview Provides AI-driven insights and recommendations on menu item performance and promotional strategies.
 *
 * - smartMenuPromotionRecommendations - A function that analyzes historical sales data and provides recommendations.
 * - SmartMenuPromotionRecommendationsInput - The input type for the smartMenuPromotionRecommendations function.
 * - SmartMenuPromotionRecommendationsOutput - The return type for the smartMenuPromotionRecommendations function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmartMenuPromotionRecommendationsInputSchema = z.object({
  startDate: z.string().datetime().describe('The start date for the sales data in ISO format (e.g., "2023-01-01T00:00:00Z").'),
  endDate: z.string().datetime().describe('The end date for the sales data in ISO format (e.g., "2023-01-31T23:59:59Z").'),
});
export type SmartMenuPromotionRecommendationsInput = z.infer<typeof SmartMenuPromotionRecommendationsInputSchema>;

const SmartMenuPromotionRecommendationsOutputSchema = z.object({
  analysis: z.string().describe('An analysis of the menu item performance based on the sales data, identifying top-selling items, underperforming items, and trends.'),
  recommendations: z.array(z.string()).describe('A list of specific, actionable recommendations for promotional strategies, menu adaptations, or inventory adjustments.'),
});
export type SmartMenuPromotionRecommendationsOutput = z.infer<typeof SmartMenuPromotionRecommendationsOutputSchema>;

// Helper function to simulate fetching historical sales data from a database.
// In a real application, this would interact with your Firestore or other database.
async function getHistoricalSalesData(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const salesData = [];
  const menuItems = [
    { name: 'Emerald Chicken Curry', basePrice: 450.00 },
    { name: 'Spiced Paneer Skewers', basePrice: 320.50 },
    { name: 'Basil Pesto Pasta', basePrice: 380.00 },
    { name: 'Mango Lassi', basePrice: 150.00 },
    { name: 'Chocolate Lava Cake', basePrice: 220.00 },
    { name: 'Mint Lemonade', basePrice: 120.50 },
    { name: 'Tandoori Fish', basePrice: 580.00 },
  ];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    if (d > new Date()) break; // Do not generate future data
    menuItems.forEach(item => {
      // Simulate some variability in sales, making some items more popular
      let quantityMultiplier = 1;
      if (item.name === 'Emerald Chicken Curry') quantityMultiplier = 1.8;
      if (item.name === 'Mango Lassi') quantityMultiplier = 1.5;
      if (item.name === 'Mint Lemonade') quantityMultiplier = 0.7;
      if (item.name === 'Tandoori Fish') quantityMultiplier = 1.2;

      const quantitySold = Math.floor(Math.random() * 20 * quantityMultiplier) + 5;
      const totalRevenue = quantitySold * item.basePrice * (1 + (Math.random() * 0.1 - 0.05)); // +/- 5% price variation
      salesData.push({
        itemName: item.name,
        quantitySold: quantitySold,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        date: d.toISOString(),
      });
    });
  }
  return salesData;
}

const smartMenuPromotionRecommendationsPrompt = ai.definePrompt({
  name: 'smartMenuPromotionRecommendationsPrompt',
  input: {
    schema: z.object({
      historicalSalesData: z.array(z.object({
        itemName: z.string(),
        quantitySold: z.number(),
        totalRevenue: z.number(),
        date: z.string().datetime(),
      })).describe('An array of historical sales records.'),
      startDate: z.string().datetime(),
      endDate: z.string().datetime(),
    }),
  },
  output: { schema: SmartMenuPromotionRecommendationsOutputSchema },
  prompt: `You are an expert restaurant consultant specializing in menu optimization and promotional strategies for the Indian market.
All currency values are in Indian Rupees (₹).
Your task is to analyze the provided historical sales data and generate actionable insights and recommendations to maximize revenue and customer satisfaction.

Here is the historical sales data covering the period from {{startDate}} to {{endDate}}:

If the JSON array below is empty, explain that there is no data to analyze and suggest checking the date range.
Otherwise, analyze the data.

JSON SALES DATA:
'''json
{{{JSON.stringify historicalSalesData}}}
'''

Based on this data, provide:
1.  An analysis of menu item performance, identifying top-selling items, underperforming items, and any noticeable trends.
2.  Specific, actionable recommendations for promotional strategies, menu adaptations, or inventory adjustments to improve sales and customer satisfaction.

Format your response as a JSON object with the following structure. Ensure the 'recommendations' field is an array of strings:

'''json
{
  "analysis": "string",
  "recommendations": [
    "string",
    "string",
    "string"
  ]
}
'''
`,
});

const smartMenuPromotionRecommendationsFlow = ai.defineFlow(
  {
    name: 'smartMenuPromotionRecommendationsFlow',
    inputSchema: SmartMenuPromotionRecommendationsInputSchema,
    outputSchema: SmartMenuPromotionRecommendationsOutputSchema,
  },
  async (input) => {
    const historicalSalesData = await getHistoricalSalesData(input.startDate, input.endDate);

    const { output } = await smartMenuPromotionRecommendationsPrompt({
      historicalSalesData,
      startDate: input.startDate,
      endDate: input.endDate,
    });

    return output!;
  }
);

export async function smartMenuPromotionRecommendations(input: SmartMenuPromotionRecommendationsInput): Promise<SmartMenuPromotionRecommendationsOutput> {
  return smartMenuPromotionRecommendationsFlow(input);
}
