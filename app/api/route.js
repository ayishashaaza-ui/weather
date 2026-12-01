
import { ChatGroq } from "@langchain/groq";

import {
  SystemMessage, // defines how your AI should behave
  HumanMessage, // the user's message
  AIMessage, // represents a previous AI response
} from "@langchain/core/messages";

export const runtime = "nodejs";

// Extract text from the model response
function extractText(content) {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");
  }

  return "";
}

// POST API
export async function POST(req) {
  try {
    // Check API key
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Groq API key is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    // Get request data
    const { message, history = [] } = await req.json();

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      !Array.isArray(history)
    ) {
      return Response.json(
        { error: "Invalid message or conversation history." },
        { status: 400 }
      );
    }

    // Initialize Groq
    const model = new ChatGroq({
      model:"openai/gpt-oss-20b",
      temperature: 0.7,
      maxTokens: 800,
      apiKey: apiKey,
    });

    // AI personality
    const systemMessage = new SystemMessage(`
  You are a friendly, conversational AI assistant.

  Rules:
  1. Keep answers short: 2 to 4 sentences by default.
  2. Give only the key point, with no long introductions or summaries.
  3. Use a short bullet list only when listing items, with at most 5 bullets.
  4. Give a longer, detailed answer only if the user asks for "detail" or "explain in depth".
  5. Never invent facts.
  6. Use Markdown only when it helps.
`);

    // Get recent conversation history
    const recentHistory = history.slice(-20);

    // Convert history into LangChain messages
    const conversation = recentHistory.map((msg) => {
      if (
        !msg ||
        typeof msg.content !== "string" ||
        !["user", "assistant"].includes(msg.role)
      ) {
        throw new Error("Invalid conversation message.");
      }

      return msg.role === "user"
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content);
    });

    // Prepare messages
    const messages = [
      systemMessage,
      ...conversation,
      new HumanMessage(message.trim()),
    ];

    // Generate response
    const result = await model.invoke(messages);

    // Extract AI response
    const reply = extractText(result.content);

    if (!reply.trim()) {
      return Response.json(
        { error: "The model returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    // Send response to frontend
    return Response.json({
      reply: reply,
    });
  } catch (error) {
    console.error("Chat API Error:", error);

    return Response.json(
      {
        error: error.message || "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}