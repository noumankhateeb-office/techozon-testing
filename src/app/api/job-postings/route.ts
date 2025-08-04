import { NextRequest, NextResponse } from "next/server";
import { db as firestore } from "@/lib/firebase";
import { jobSchema } from "@/types/job";
import { collection, getDocs, addDoc, DocumentData } from 'firebase/firestore';

export async function GET() {
  try {
    const snapshot = await getDocs(collection(firestore, "jobPostings"));
    const data = snapshot.docs.map((doc: DocumentData) => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch jobs",
      details: error.message 
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Received body:", body);
    
    // Validate and transform the data
    const validationResult = jobSchema.safeParse(body);
    if (!validationResult.success) {
      console.error("Validation errors:", validationResult.error.errors);
      return NextResponse.json({ 
        success: false, 
        error: "Validation failed", 
        details: validationResult.error.errors,
        receivedData: body
      }, { status: 400 });
    }

    const data = validationResult.data;
    const now = new Date();

    // Create the document
    try {
      const doc = await addDoc(collection(firestore, "jobPostings"), {
        ...data,
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json({ success: true, id: doc.id });
    } catch (dbError: any) {
      console.error("Database error:", dbError);
      return NextResponse.json({ 
        success: false, 
        error: "Failed to save to database",
        details: dbError.message 
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Internal server error",
      details: error.message 
    }, { status: 500 });
  }
}