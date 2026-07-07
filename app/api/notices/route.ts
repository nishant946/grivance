import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const notices = await db.notice.findMany({
      include: {
        publishedBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(notices);
  } catch (error: any) {
    console.error("Fetch notices error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "DIRECTOR") {
      return NextResponse.json({ error: "Forbidden: Director only" }, { status: 403 });
    }

    const body = await req.json();
    const { title, description } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }

    const newNotice = await db.notice.create({
      data: {
        title,
        description,
        publishedById: session.userId,
      },
    });

    // Notify all users about the new notice
    const users = await db.user.findMany({
      select: { id: true },
    });

    for (const u of users) {
      await db.notification.create({
        data: {
          userId: u.id,
          title: "New Announcement",
          message: `A new notice "${title}" has been published by the Director.`,
          type: "NOTICE_PUBLISHED",
        },
      });
    }

    return NextResponse.json(newNotice, { status: 201 });
  } catch (error: any) {
    console.error("Create notice error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
