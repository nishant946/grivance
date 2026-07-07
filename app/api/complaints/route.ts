import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { role, userId } = session;

    // Fetch user details to get their department if head/staff
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let complaints: any[] = [];

    if (role === "STUDENT") {
      complaints = await db.complaint.findMany({
        where: { studentId: userId },
        include: {
          department: { select: { name: true } },
          assignedStaff: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "DEPT_HEAD" || role === "DEPT_STAFF") {
      if (!user.departmentId) {
        return NextResponse.json([]);
      }
      complaints = await db.complaint.findMany({
        where: { departmentId: user.departmentId },
        include: {
          student: { select: { name: true, rollNumber: true, semester: true } },
          assignedStaff: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "DIRECTOR" || role === "ADMIN") {
      complaints = await db.complaint.findMany({
        include: {
          student: { select: { name: true, rollNumber: true } },
          department: { select: { name: true } },
          assignedStaff: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json(complaints);
  } catch (error: any) {
    console.error("Fetch complaints error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden: Students only" }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, category, priority, departmentId } = body;

    if (!title || !description || !category || !priority || !departmentId) {
      return NextResponse.json(
        { error: "Title, description, category, priority, and department are required" },
        { status: 400 }
      );
    }

    // Create complaint
    const newComplaint = await db.complaint.create({
      data: {
        title,
        description,
        category,
        priority,
        status: "NEW",
        studentId: session.userId,
        departmentId,
        isEscalated: false,
      },
    });

    // Create timeline entry
    await db.complaintTimeline.create({
      data: {
        complaintId: newComplaint.id,
        action: "CREATED",
        performedBy: session.email,
        remarks: "Grievance submitted successfully.",
      },
    });

    // Notify Department Head (if exists)
    const dept = await db.department.findUnique({
      where: { id: departmentId },
      select: { headId: true, name: true },
    });

    if (dept?.headId) {
      await db.notification.create({
        data: {
          userId: dept.headId,
          title: "New Grievance Submitted",
          message: `A new complaint "${title}" has been submitted for ${dept.name} department.`,
          type: "COMPLAINT_SUBMITTED",
        },
      });
    }

    return NextResponse.json(newComplaint, { status: 201 });
  } catch (error: any) {
    console.error("Create complaint error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
