import Groq from "groq-sdk"

// validate API key
export async function POST(req: Request) {
  try {
    const { apiKey } = await req.json()
    if (!apiKey?.trim()) return Response.json({ success: false, message: "API key required" }, { status: 400 })

    const groq = new Groq({ apiKey })
    await groq.models.list()  // free call, and doesn't depend on any one model

    return Response.json({ success: true, message: "API key is valid" })
  } catch {
    return Response.json({ success: false, message: "Invalid API key" }, { status: 400 })
  }
}
