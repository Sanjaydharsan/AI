// app/api/query/route.js
import { NextResponse } from "next/server";
import { handleCricketQuery } from "@/lib/query";

export async function POST(req) {
  try {
    const body = await req.json();
    const { query } = body;

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const response = await handleCricketQuery(query);
    return NextResponse.json(response);
  } catch (err) {
    console.error("Error handling cricket query:", err.message);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
