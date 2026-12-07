
import { NextResponse } from "next/server";
import serviceUsage from "@/data/service-usage.json";

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      count: serviceUsage.length,
      data: serviceUsage,
    });
  } catch (error) {
    console.error("Error fetching usage data:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch service usage data",
      },
      { status: 500 }
    );
  }
}
