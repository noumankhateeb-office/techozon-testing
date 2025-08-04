import { NextRequest, NextResponse } from "next/server";
import { db as firestore } from "@/lib/firebase";
import { jobSchema } from "@/types/job";
import { doc, getDoc, updateDoc, deleteDoc, DocumentData } from 'firebase/firestore';

type Params = { params: { id: string } };

export async function GET(_: NextRequest, { params }: Params) {
  try {
    const docRef = doc(firestore, "jobPostings", params.id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ success: false, error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      data: { id: docSnap.id, ...docSnap.data() } 
    });
  } catch (error: any) {
    console.error("Error fetching job:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch job",
      details: error.message 
    }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const body = await req.json();
    console.log("Received body for update:", body);
    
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
    const docRef = doc(firestore, "jobPostings", params.id);
    
    // Check if document exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ 
        success: false, 
        error: "Job not found" 
      }, { status: 404 });
    }

    // Update the document
    try {
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date(),
      });

      return NextResponse.json({ success: true });
    } catch (dbError: any) {
      console.error("Database error:", dbError);
      return NextResponse.json({ 
        success: false, 
        error: "Failed to update job",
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

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    const docRef = doc(firestore, "jobPostings", params.id);
    
    // Check if document exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ 
        success: false, 
        error: "Job not found" 
      }, { status: 404 });
    }

    // Delete the document
    await deleteDoc(docRef);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting job:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to delete job",
      details: error.message 
    }, { status: 500 });
  }
}
