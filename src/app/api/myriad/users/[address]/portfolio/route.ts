import { NextRequest, NextResponse } from 'next/server';

const MYRIAD_API_BASE_URL = process.env.NEXT_PUBLIC_MYRIAD_API_BASE_URL || 'https://api-v2.myriadprotocol.com';
const MYRIAD_API_KEY = process.env.NEXT_PUBLIC_MYRIAD_API_KEY || 'myr_sk_live_s1otx8qszb579g2sqj7y7ozbmktucr3xivy8tcx1zk';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();

    const url = `${MYRIAD_API_BASE_URL}/users/${address}/portfolio${queryString ? '?' + queryString : ''}`;

    console.log('Proxying portfolio request to:', url);

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MYRIAD_API_KEY}`,
        'X-API-Key': MYRIAD_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Myriad API error:', response.status, errorText);
      return NextResponse.json(
        { error: `Myriad API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Myriad API', details: String(error) },
      { status: 500 }
    );
  }
}
