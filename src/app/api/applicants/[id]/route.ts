import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Params = { params: { id: string } };

// GET applicant by ID
export async function GET(_: NextRequest, { params }: Params) {
  try {
    const docRef = doc(db, "JobApplicants", params.id);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
      return NextResponse.json({ 
        success: false, 
        error: "Applicant not found" 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      data: { id: snapshot.id, ...snapshot.data() } 
    });
  } catch (error: any) {
    console.error("Error fetching applicant:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch applicant",
      details: error.message 
    }, { status: 500 });
  }
}

// PATCH to update applicant (including status)
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const body = await req.json();
    const docRef = doc(db, "JobApplicants", params.id);
    
    // Check if document exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ 
        success: false, 
        error: "Applicant not found" 
      }, { status: 404 });
    }

    // Update the document with new data and timestamp
    await updateDoc(docRef, {
      ...body,
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error updating applicant:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to update applicant",
      details: error.message 
    }, { status: 500 });
  }
} 