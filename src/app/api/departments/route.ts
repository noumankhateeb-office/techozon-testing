import { NextRequest, NextResponse } from "next/server";
import { db as firestore } from "@/lib/firebase";
import { departmentSchema } from "@/types/department";
import { collection, getDocs, addDoc, DocumentData } from "firebase/firestore";

export async function GET() {
  const snapshot = await getDocs(collection(firestore, "departments"));
  const data = snapshot.docs.map((doc: DocumentData) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return NextResponse.json({ success: true, data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate and transform
    const validData = departmentSchema.parse(body);
    const now = new Date();

    const docData = {
      ...validData,
      createdAt: now,
      updatedAt: now,
    };

    const doc = await addDoc(collection(firestore, "departments"), docData);

    return NextResponse.json({ success: true, id: doc.id });
  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Validation or Server Error",
        message: error?.errors?.[0]?.message || error.message || "Unknown error",
      },
      { status: 400 }
    );
  }
}
