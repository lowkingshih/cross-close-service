import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.userBinding.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { reminderLogs: true },
      },
    },
  });

  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lineUserId, name } = await req.json();

  if (!lineUserId || !name) {
    return NextResponse.json(
      { error: "lineUserId and name are required" },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.userBinding.create({
      data: { lineUserId, name },
    });
    return NextResponse.json(user);
  } catch {
    return NextResponse.json(
      { error: "Failed to create user binding" },
      { status: 500 }
    );
  }
}
