import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = body.message;
    console.log("Received message:", message);

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required and must be a string" },
        { status: 400 }
      );
    }

    const chat = await model.startChat({ history: [] });
    const result = await chat.sendMessage(message);
    const response = result.response.text();

    return NextResponse.json({ response });
  } catch (err) {
    console.error("Gemini API Error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
