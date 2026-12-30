import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/requireAdmin";
import { apiError } from "@/lib/utils";
import type { CreateDivisionBody } from "@/types";

export async function GET() {
  try {
    const divisions = await prisma.division.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return Response.json(divisions);
  } catch {
    return apiError("Failed to fetch divisions", 500);
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body: CreateDivisionBody = await req.json();
    const name = body.name?.trim();

    if (!name) {
      return apiError("name is required");
    }

    const existing = await prisma.division.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if (existing) {
      return apiError("Division already exists");
    }

    const lastDivision = await prisma.division.findFirst({
      orderBy: [{ sortOrder: "desc" }, { id: "desc" }],
      select: { sortOrder: true },
    });

    const division = await prisma.division.create({
      data: {
        name,
        sortOrder: (lastDivision?.sortOrder ?? -1) + 1,
      },
    });

    return Response.json(division, { status: 201 });
  } catch {
    return apiError("Failed to create division", 500);
  }
}