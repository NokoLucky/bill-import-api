import { NextRequest, NextResponse } from 'next/server';
import { BillImportInputSchema } from '../../lib/types';
import { parseBillsWithGroq } from '../../utils/groq-client';

export async function POST(request: NextRequest) {
  const headers = new Headers({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  });

  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { headers, status: 200 });
  }

  if (request.method !== 'POST') {
    return new NextResponse(
      JSON.stringify({ error: 'Method not allowed' }),
      { headers, status: 405 }
    );
  }

  try {
    const body = await request.json();
    
    const validationResult = BillImportInputSchema.safeParse(body);
    if (!validationResult.success) {
      return new NextResponse(
        JSON.stringify({ 
          error: 'Invalid input', 
          details: validationResult.error.errors 
        }),
        { headers, status: 400 }
      );
    }

    const { text } = validationResult.data;
    const result = await parseBillsWithGroq(text);
    
    return new NextResponse(
      JSON.stringify(result),
      { headers, status: 200 }
    );
  } catch (error) {
    console.error('Error parsing bills:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Failed to parse bills',
        details: errorMessage
      }),
      { headers, status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
