// GET = get by id, PUT = update, DELETE = delete
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const ref = doc(db, "Employees", params.id);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    return NextResponse.json({ success: false, error: "Employee not found" });
  }
  return NextResponse.json({ success: true, data: { id: snapshot.id, ...snapshot.data() } });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const data = await req.json();
  await updateDoc(doc(db, "Employees", params.id), data);
  return NextResponse.json({ success: true });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await deleteDoc(doc(db, "Employees", params.id));
  return NextResponse.json({ success: true });
}
