import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // ACADEMIC or SUPPORT

    const whereClause: any = { status: "ACTIVE" };
    if (type) {
      whereClause.type = type;
    }

    const departments = await db.department.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        head: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(departments);
  } catch (error: any) {
    console.error("Fetch departments error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, headId, type } = body;

    if (!name) {
      return NextResponse.json({ error: "Department name is required" }, { status: 400 });
    }

    // Check if name unique
    const existing = await db.department.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json({ error: "Department already exists" }, { status: 400 });
    }

    const newDept = await db.department.create({
      data: {
        name,
        description,
        type: type || "SUPPORT",
        headId: headId || null,
      },
    });

    if (headId) {
      // update the user role to DEPT_HEAD
      await db.user.update({
        where: { id: headId },
        data: {
          role: "DEPT_HEAD",
          departmentId: newDept.id,
        },
      });
    }

    return NextResponse.json(newDept, { status: 201 });
  } catch (error: any) {
    console.error("Create department error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
