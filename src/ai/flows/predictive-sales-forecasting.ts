'use server';
/**
 * @fileOverview This file implements a Genkit flow for predictive sales forecasting.
 *
 * - predictiveSalesForecasting - A function that analyzes historical order data to predict future sales velocity and ingredient needs.
 * - PredictiveSalesForecastingInput - The input type for the predictiveSalesForecasting function.
 * - PredictiveSalesForecastingOutput - The return type for the predictiveSalesForecasting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictiveSalesForecastingInputSchema = z.object({
  historicalOrders: z
    .array(
      z.object({
        menuItemId: z.string().describe('The ID of the menu item sold.'),
        quantity: z.number().describe('The quantity of the menu item sold.'),
        orderDate: z.string().describe('The date of the order in YYYY-MM-DD format.'),
      })
    )
    .describe('An array of historical order items.'),
  menuItemIngredients: z
    .array(
      z.object({
        menuItemId: z.string().describe('The ID of the menu item.'),
        ingredients: z
          .array(
            z.object({
              ingredientId: z.string().describe('The ID of the ingredient.'),
              quantityPerItem: z
                .number()
                .describe('The quantity of this ingredient required per unit of the menu item.'),
            })
          )
          .describe('An array of ingredients and their quantities for this menu item.'),
      })
    )
    .describe('A list of menu items with their constituent ingredients and quantities.'),
  predictionPeriodDays: z
    .number()
    .int()
    .positive()
    .describe('The number of days into the future for which to make predictions.'),
  context: z
    .string()
    .optional()
    .describe('Optional context or specific events that might influence sales (e.g., holidays, promotions).'),
});
export type PredictiveSalesForecastingInput = z.infer<
  typeof PredictiveSalesForecastingInputSchema
>;

const PredictiveSalesForecastingOutputSchema = z.object({
  predictionPeriodDays: z
    .number()
    .int()
    .positive()
    .describe('The number of days covered by this sales prediction.'),
  topSellingItemsPredictions: z
    .array(
      z.object({
        menuItemId: z.string().describe('The ID of the predicted top-selling menu item.'),
        predictedSalesQuantity: z
          .number()
          .positive()
          .describe('The predicted total sales quantity for this menu item over the prediction period.'),
        reasoning: z
          .string()
          .describe('A brief explanation for the predicted sales quantity of this item.'),
      })
    )
    .describe('Predictions for top-selling menu items including their quantities and reasoning.'),
  ingredientNeedsPredictions: z
    .array(
      z.object({
        ingredientId: z.string().describe('The ID of the ingredient.'),
        predictedQuantityNeeded: z
          .number()
          .positive()
          .describe('The total predicted quantity of this ingredient needed for the prediction period.'),
        reasoning: z
          .string()
          .describe('A brief explanation for the predicted ingredient quantity needed.'),
      })
    )
    .describe('Predictions for ingredient quantities needed based on sales predictions.'),
  generalInsights: z
    .string()
    .describe('General insights, trends, and recommendations derived from the analysis.'),
});
export type PredictiveSalesForecastingOutput = z.infer<
  typeof PredictiveSalesForecastingOutputSchema
>;

export async function predictiveSalesForecasting(
  input: PredictiveSalesForecastingInput
): Promise<PredictiveSalesForecastingOutput> {
  return predictiveSalesForecastingFlow(input);
}

const predictiveSalesForecastingPrompt = ai.definePrompt({
  name: 'predictiveSalesForecastingPrompt',
  input: {schema: PredictiveSalesForecastingInputSchema},
  output: {schema: PredictiveSalesForecastingOutputSchema},
  prompt: `You are an AI sales velocity forecaster and inventory planner for a restaurant.
Your task is to analyze historical order data and a list of menu item ingredients to predict future sales of menu items and the corresponding ingredient needs for a specified period.

Here is the historical order data:
{{#each historicalOrders}}
- Order Date: {{{orderDate}}}, Menu Item: {{{menuItemId}}}, Quantity: {{{quantity}}}
{{/each}}

Here are the ingredients for each menu item:
{{#each menuItemIngredients}}
- Menu Item: {{{menuItemId}}}
  Ingredients:
  {{#each ingredients}}
  - Ingredient: {{{ingredientId}}}, Quantity per item: {{{quantityPerItem}}}
  {{/each}}
{{/each}}

Prediction Period: {{{predictionPeriodDays}}} days.

{{#if context}}
Additional Context: {{{context}}}
{{/if}}

Based on this data, predict the top-selling menu items and the total quantities of each ingredient needed for the next {{{predictionPeriodDays}}} days. Provide a brief reasoning for each prediction. Also, provide general insights or recommendations.

Ensure your output strictly adheres to the provided JSON schema.`,
});

const predictiveSalesForecastingFlow = ai.defineFlow(
  {
    name: 'predictiveSalesForecastingFlow',
    inputSchema: PredictiveSalesForecastingInputSchema,
    outputSchema: PredictiveSalesForecastingOutputSchema,
  },
  async input => {
    const {output} = await predictiveSalesForecastingPrompt(input);
    return output!;
  }
);
