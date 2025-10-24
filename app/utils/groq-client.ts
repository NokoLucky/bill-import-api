import { BillImportOutput } from '../lib/types';

const categories = [
  'Utilities', 
  'Rent/Mortgage', 
  'Insurance', 
  'Subscriptions', 
  'Loans', 
  'Credit Cards', 
  'Medical', 
  'Transportation', 
  'Entertainment', 
  'Other'
];

export async function parseBillsWithGroq(text: string): Promise<BillImportOutput> {
  const currentDate = new Date();
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const lastDayFormatted = lastDayOfMonth.toISOString().split('T')[0];

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: `You are an expert at parsing unstructured text and extracting financial bill information. Extract bill information from the provided text and return it as valid JSON.

IMPORTANT INSTRUCTIONS:
- Available categories: ${categories.join(', ')}
- If no due date is mentioned, set it to ${lastDayFormatted} (last day of current month)
- Convert amounts to numbers (remove currency symbols)
- Dates must be in YYYY-MM-DD format
- If frequency isn't specified, assume 'monthly'
- Only extract bills that have both a name and amount
- Return exactly this JSON structure: { "bills": [{ "name": string, "amount": number, "dueDate": string, "category": string, "frequency": string }] }

Example output:
{
  "bills": [
    {
      "name": "Netflix",
      "amount": 199,
      "dueDate": "2024-12-05",
      "category": "Subscriptions",
      "frequency": "monthly"
    }
  ]
}`
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.1,
      max_tokens: 1024,
      response_format: { type: 'json_object' }
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  
  if (!content) {
    throw new Error('No response content from Groq API');
  }

  try {
    const parsed = JSON.parse(content);
    
    if (!parsed.bills || !Array.isArray(parsed.bills)) {
      throw new Error('Invalid response format: missing bills array');
    }

    return parsed;
  } catch (parseError) {
    console.error('Failed to parse Groq response:', content);
    throw new Error('Invalid JSON response from AI');
  }
}
