import { getPublicPlatformData } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicPlatformData();
    return Response.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Public API error:", err);
    return Response.json(
      { error: "Failed to load Megathon public details." },
      { status: 500 }
    );
  }
}
