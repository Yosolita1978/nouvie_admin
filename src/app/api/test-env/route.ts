import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      env_check: {
        hasBaseId: !!process.env.NEXT_PUBLIC_AIRTABLE_BASE_ID,
        hasApiKey: !!process.env.AIRTABLE_API_KEY,
        baseIdLength: process.env.NEXT_PUBLIC_AIRTABLE_BASE_ID?.length || 0,
        apiKeyLength: process.env.AIRTABLE_API_KEY?.length || 0,
        baseIdStartsWith: process.env.NEXT_PUBLIC_AIRTABLE_BASE_ID?.substring(0, 3),
        apiKeyStartsWith: process.env.AIRTABLE_API_KEY?.substring(0, 3),
      }
    });
  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'Unknown stack',
    });
  }
}