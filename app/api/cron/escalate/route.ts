import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const force = searchParams.get("force") === "true";

    // 7 days ago
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 7);

    // Find all complaints not in final states and not already escalated
    // Final states: RESOLVED, CLOSED, REJECTED
    const unresolvedComplaints = await db.complaint.findMany({
      where: {
        status: {
          notIn: ["RESOLVED", "CLOSED", "REJECTED", "ESCALATED"],
        },
        isEscalated: false,
        ...(force ? {} : { createdAt: { lte: cutoffDate } }),
      },
      include: {
        department: true,
      },
    });

    if (unresolvedComplaints.length === 0) {
      return NextResponse.json({
        message: "No complaints required escalation.",
        escalatedCount: 0,
      });
    }

    // Find Director to notify
    const director = await db.user.findFirst({
      where: { role: "DIRECTOR" },
    });

    const escalatedIds: string[] = [];

    // Perform escalation
    for (const complaint of unresolvedComplaints) {
      await db.complaint.update({
        where: { id: complaint.id },
        data: {
          status: "ESCALATED",
          isEscalated: true,
        },
      });

      // Create timeline entry
      await db.complaintTimeline.create({
        data: {
          complaintId: complaint.id,
          action: "ESCALATED",
          performedBy: "SYSTEM (Cron Escalation)",
          remarks: "Grievance auto-escalated to Director due to resolution delay exceeding target threshold.",
        },
      });

      // Notify Director
      if (director) {
        await db.notification.create({
          data: {
            userId: director.id,
            title: "Grievance Escalated",
            message: `Grievance "${complaint.title}" has been escalated from ${complaint.department.name} department.`,
            type: "ESCALATED",
          },
        });
      }

      escalatedIds.push(complaint.id);
    }

    return NextResponse.json({
      message: `Successfully escalated ${escalatedIds.length} complaints.`,
      escalatedCount: escalatedIds.length,
      escalatedIds,
    });
  } catch (error: any) {
    console.error("Escalation cron error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}

// Support GET for simple browser-based execution/testing
export async function GET(req: NextRequest) {
  return POST(req);
}
