import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { departmentSchema } from "@/types/department";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, context: { params: { id: string } }) {
  try {
  const { id } = context.params;
  const docRef = doc(db, "departments", id);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
      return NextResponse.json({ success: false, error: "Department not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: snapshot.data() }, { status: 200 });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch department" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const body = await req.json();

    const validData = departmentSchema.parse(body);

    const docRef = doc(db, "departments", params.id);
    await updateDoc(docRef, {
      ...validData,
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("PUT error:", error);
    return NextResponse.json({
      success: false,
      error: error.errors?.[0]?.message || error.message || "Failed to update department",
    }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const docRef = doc(db, "departments", params.id);
    await deleteDoc(docRef);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE error:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to delete department",
      details: error.message,
    }, { status: 500 });
  }
}
