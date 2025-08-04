// POST = create, GET = get all employees
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { ZodError } from "zod";
import { z } from "zod";

export async function GET() {
  const snapshot = await getDocs(collection(db, "Employees"));
  const employees = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
  return NextResponse.json({ success: true, data: employees });
}

// Employee schema
const employeeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  department: z.string().min(1, "Department is required"),
  position: z.string().min(1, "Position is required"),
  startDate: z.string().min(1, "Start date is required"),
  status: z.enum(["Active", "Inactive"]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Validate request body against employee schema
    const data = employeeSchema.parse(body);

    // Save to Firestore
    const docRef = await addDoc(collection(db, "Employees"), data);
    
    return NextResponse.json({ 
      success: true, 
      data: { id: docRef.id, ...data } 
    });
  } catch (error) {
    console.error(error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          issues: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}








