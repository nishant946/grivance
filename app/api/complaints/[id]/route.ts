import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const complaint = await db.complaint.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            rollNumber: true,
            semester: true,
            phone: true,
          },
        },
        department: { select: { id: true, name: true } },
        assignedStaff: { select: { id: true, name: true, email: true } },
        timeline: { orderBy: { createdAt: "desc" } },
        feedbacks: true,
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Role-based visibility check
    if (session.role === "STUDENT" && complaint.studentId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (
      (session.role === "DEPT_HEAD" || session.role === "DEPT_STAFF") &&
      complaint.departmentId !== (await getUserDepartmentId(session.userId))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(complaint);
  } catch (error: any) {
    console.error("Fetch complaint detail error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, priority, assignedToId, remarks, dueDate, departmentId } = body;

    const complaint = await db.complaint.findUnique({
      where: { id },
      include: { department: true, student: true },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Validate access
    const isStudentOwner = complaint.studentId === session.userId;
    const userDeptId = await getUserDepartmentId(session.userId);
    const isDeptMember = complaint.departmentId === userDeptId;
    const isDirector = session.role === "DIRECTOR";
    const isAdmin = session.role === "ADMIN";

    if (!isStudentOwner && !isDeptMember && !isDirector && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData: any = {};
    const timelineEntries: any[] = [];

    // 1. Department Transfer (Director or Admin only)
    if (departmentId && departmentId !== complaint.departmentId) {
      if (!isDirector && !isAdmin) {
        return NextResponse.json({ error: "Only Directors or Admins can transfer departments" }, { status: 403 });
      }
      const newDept = await db.department.findUnique({ where: { id: departmentId } });
      if (newDept) {
        updateData.departmentId = departmentId;
        // Unassign staff as department changed
        updateData.assignedToId = null;
        timelineEntries.push({
          action: "TRANSFER",
          performedBy: `${session.role} (${session.email})`,
          remarks: `Transferred grievance from ${complaint.department.name} to ${newDept.name}.`,
        });
      }
    }

    // 2. Assign Staff (Dept Head, Director, or Admin only)
    if (assignedToId !== undefined && assignedToId !== complaint.assignedToId) {
      if (session.role !== "DEPT_HEAD" && !isDirector && !isAdmin) {
        return NextResponse.json({ error: "Forbidden: Only Department Heads or Directors can assign staff" }, { status: 403 });
      }
      updateData.assignedToId = assignedToId;
      if (assignedToId) {
        const staff = await db.user.findUnique({ where: { id: assignedToId } });
        if (staff) {
          updateData.status = "ASSIGNED";
          timelineEntries.push({
            action: "ASSIGNED_STAFF",
            performedBy: `${session.role} (${session.email})`,
            remarks: `Assigned grievance to staff member: ${staff.name}.`,
          });
          // Notify staff member
          await db.notification.create({
            data: {
              userId: staff.id,
              title: "New Grievance Assigned",
              message: `You have been assigned the grievance: "${complaint.title}".`,
              type: "COMPLAINT_ASSIGNED",
            },
          });
        }
      } else {
        timelineEntries.push({
          action: "UNASSIGNED",
          performedBy: `${session.role} (${session.email})`,
          remarks: `Unassigned staff member from grievance.`,
        });
      }
    }

    // 3. Update Priority (Dept Head, Director, Admin only)
    if (priority && priority !== complaint.priority) {
      if (session.role !== "DEPT_HEAD" && !isDirector && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      updateData.priority = priority;
      timelineEntries.push({
        action: "STATUS_UPDATE",
        performedBy: `${session.role} (${session.email})`,
        remarks: `Updated priority to ${priority}.`,
      });
    }

    // 4. Update Due Date (Dept Head, Director, Admin only)
    if (dueDate !== undefined) {
      if (session.role !== "DEPT_HEAD" && !isDirector && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
      timelineEntries.push({
        action: "STATUS_UPDATE",
        performedBy: `${session.role} (${session.email})`,
        remarks: dueDate
          ? `Set resolution target date to ${new Date(dueDate).toLocaleDateString()}.`
          : "Cleared resolution target date.",
      });
    }

    // 5. Update Status (Student, Staff, Head, Director, Admin)
    if (status && status !== complaint.status) {
      let allowed = false;

      // Rule validation:
      if (isDirector || isAdmin) {
        allowed = true; // Director/Admin can change to any status
      } else if (session.role === "DEPT_HEAD" || session.role === "DEPT_STAFF") {
        // Department heads and staff can set status, except they can't force close (usually student closes after review, or head resolves)
        allowed = true;
      } else if (session.role === "STUDENT") {
        // Students can reopen resolved complaints or close resolved complaints
        if (status === "CLOSED" && complaint.status === "RESOLVED") {
          allowed = true;
        } else if (status === "IN_PROGRESS" && complaint.status === "RESOLVED") {
          // Reopening
          allowed = true;
        }
      }

      if (!allowed) {
        return NextResponse.json({ error: "Status update transition not permitted for this role" }, { status: 400 });
      }

      updateData.status = status;
      if (status === "RESOLVED") {
        updateData.resolvedAt = new Date();
      }

      timelineEntries.push({
        action: status === "RESOLVED" ? "RESOLVED" : status === "CLOSED" ? "CLOSED" : "STATUS_UPDATE",
        performedBy: `${session.role} (${session.email})`,
        remarks: remarks || `Status updated to ${status.replace("_", " ")}.`,
      });

      // Notify student if department resolved/closed it
      if (session.role !== "STUDENT") {
        await db.notification.create({
          data: {
            userId: complaint.studentId,
            title: `Grievance Status: ${status.replace("_", " ")}`,
            message: `Your grievance "${complaint.title}" is now ${status.replace("_", " ")}.`,
            type: "STATUS_UPDATED",
          },
        });
      }
    } else if (remarks) {
      // Just adding remarks without status update
      timelineEntries.push({
        action: "REMARK",
        performedBy: `${session.role} (${session.email})`,
        remarks,
      });
    }

    // Save changes
    const updatedComplaint = await db.complaint.update({
      where: { id },
      data: updateData,
      include: {
        student: { select: { name: true } },
        department: { select: { name: true } },
        assignedStaff: { select: { name: true } },
      },
    });

    // Create timeline entries
    for (const entry of timelineEntries) {
      await db.complaintTimeline.create({
        data: {
          complaintId: id,
          ...entry,
        },
      });
    }

    return NextResponse.json(updatedComplaint);
  } catch (error: any) {
    console.error("Update complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const complaint = await db.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Students can delete only if they own it and the status is "NEW"
    if (session.role === "STUDENT") {
      if (complaint.studentId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (complaint.status !== "NEW") {
        return NextResponse.json({ error: "Cannot delete a complaint that is already being processed" }, { status: 400 });
      }
    } else if (session.role !== "ADMIN" && session.role !== "DIRECTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.complaint.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Grievance deleted successfully" });
  } catch (error: any) {
    console.error("Delete complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

async function getUserDepartmentId(userId: string): Promise<string | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { departmentId: true },
  });
  return user?.departmentId || null;
}
