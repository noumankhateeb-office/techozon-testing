import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const docRef = doc(db, "JobApplicants", params.id);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
      return NextResponse.json({ success: false, error: "Applicant not found" }, { status: 404 });
    }

    const applicant = snapshot.data();
    const cvContent = {
      fullName: applicant.fullName,
      email: applicant.email,
      phoneNumber: applicant.phoneNumber,
      position: applicant.position,
      experience: applicant.experience,
      education: applicant.education,
      skills: applicant.skills,
      interest: applicant.interest,
    };

    return NextResponse.json({ success: true, data: cvContent });
  } catch (error) {
    console.error("Error fetching CV:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch CV",
      details: error.message 
    }, { status: 500 });
  }
} 