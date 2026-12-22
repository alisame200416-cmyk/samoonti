import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export interface GeminiInsightResponse {
  summary: string;
  recommendations: string[];
  peakHourTip: string;
  wasteReductionTip: string;
}

export async function generateBakeryAiInsights(params: {
  bakeryName: string;
  lang: 'ar' | 'en' | 'ku';
  totalPredictedUnits: number;
  stockoutItems: string[];
  surplusItems: string[];
  peakHours: string[];
}): Promise<GeminiInsightResponse> {
  const languageLabel =
    params.lang === 'ar'
      ? 'Arabic (Modern Standard, concise Iraqi bakery context)'
      : params.lang === 'ku'
        ? 'Kurdish Sorani (using proper Arabic-based Kurdish script)'
        : 'English';

  const prompt = `Analyze this demonstration Iraqi bakery operational snapshot and produce crisp, practical production advice in ${languageLabel}.
Bakery: ${params.bakeryName}
Predicted Daily Demand (units): ${params.totalPredictedUnits}
Peak Demand Windows: ${params.peakHours.join(', ')}
Low Stock / Stockout Risk Products: ${params.stockoutItems.join(', ') || 'None'}
Surplus / Unsold Risk Products: ${params.surplusItems.join(', ') || 'None'}

Respond strictly in JSON matching the requested schema. Clearly ground advice in the figures above without fabricating extra sales percentages.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction:
      'You are an operations advisor for local bakeries in Iraq. Keep recommendations short, direct, and actionable for non-technical bakery owners. Always respond in the requested language.',
    generation_config: { thinking_level: 'low' },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          recommendations: {
            type: 'array',
            items: { type: 'string' },
          },
          peakHourTip: { type: 'string' },
          wasteReductionTip: { type: 'string' },
        },
        required: ['summary', 'recommendations', 'peakHourTip', 'wasteReductionTip'],
      },
    },
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Empty response from AI insights engine');
  }
  return JSON.parse(text) as GeminiInsightResponse;
}
