import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import * as bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const departmentId = searchParams.get("departmentId");

    const whereClause: any = {};
    if (role) {
      whereClause.role = role;
    }
    if (departmentId) {
      whereClause.departmentId = departmentId;
    }

    // Security: Only Admin/Director can list arbitrary users.
    // Staff/Heads can list other staff in their department.
    if (session.role === "DEPT_HEAD" || session.role === "DEPT_STAFF") {
      const user = await db.user.findUnique({ where: { id: session.userId } });
      if (!user?.departmentId) {
        return NextResponse.json([]);
      }
      whereClause.departmentId = user.departmentId;
    }

    const users = await db.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        rollNumber: true,
        semester: true,
        phone: true,
        department: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(users);
  } catch (error: any) {
    console.error("Fetch users error:", error);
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
    const { name, email, password, role, departmentId, rollNumber, semester, phone } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Name, email, password, and role are required" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 400 }
      );
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        departmentId: departmentId || null,
        rollNumber: rollNumber || null,
        semester: semester || null,
        phone: phone || null,
      },
    });

    // If role is DEPT_HEAD, update the department to refer to this user
    if (role === "DEPT_HEAD" && departmentId) {
      await db.department.update({
        where: { id: departmentId },
        data: { headId: newUser.id },
      });
    }

    return NextResponse.json(
      {
        message: "User created successfully",
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create user error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
