import { NextResponse } from 'next/server';
import { adminDB } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

const API_KEY = process.env.API_KEY;

export async function POST(request: Request) {
  // Verify API key
  const headersList = headers();
  const authHeader = headersList.get('authorization');
  
  if (!authHeader || authHeader !== `Bearer ${API_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const jobData = await request.json();
    
    // Validate required fields
    if (!jobData.firebase_id || !jobData.title) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Store in Firestore
    await adminDB
      .collection('jobs')
      .doc(jobData.firebase_id)
      .set(
        {
          title: jobData.title,
          description: jobData.description,
          department: jobData.department,
          location: jobData.location,
          type: jobData.type,
          created_at: jobData.created_at,
          updated_at: jobData.updated_at,
          synced_at: new Date().toISOString(),
        },
        { merge: true }
      );

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Error syncing job:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 