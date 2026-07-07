import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden: Students only" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { rating, comment } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const complaint = await db.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    if (complaint.studentId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Create feedback
    const feedback = await db.feedback.create({
      data: {
        complaintId: id,
        rating: Number(rating),
        comment: comment || null,
      },
    });

    // Automatically update complaint status to CLOSED
    await db.complaint.update({
      where: { id },
      data: { status: "CLOSED" },
    });

    // Create timeline log
    await db.complaintTimeline.create({
      data: {
        complaintId: id,
        action: "CLOSED",
        performedBy: `STUDENT (${session.email})`,
        remarks: `Feedback rating: ${rating}/5. Comment: ${comment || "None"}. Complaint closed.`,
      },
    });

    return NextResponse.json(feedback, { status: 201 });
  } catch (error: any) {
    console.error("Create feedback error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
