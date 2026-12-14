
 // api/chat.js

const GROQ_MODEL = "openai/gpt-oss-20b";

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: { message: "Only POST requests are supported." }
        });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
        return res.status(503).json({
            error: { message: "GROQ_API_KEY is missing in Vercel." }
        });
    }

    try {
        const { task, ...groqBody } = req.body;
        const titleRequest = task === "title";
        const messages = titleRequest
            ? [
                {
                    role: "system",
                    content: "Create a concise 3-6 word chat title from the user's first message. Correct obvious spelling and capitalization. Output only the title, with no quotes or punctuation."
                },
                ...(groqBody.messages || [])
            ]
            : groqBody.messages;

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...groqBody,
                    messages,
                    model: GROQ_MODEL
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Groq error:", data);

            return res.status(response.status).json({
                error: {
                    message: data?.error?.message ||
                        "Groq API request failed."
                }
            });
        }

        return res.status(200).json(data);

    } catch (error) {
        console.error("Backend error:", error);

        return res.status(502).json({
            error: {
                message: "Unable to connect to Groq."
            }
        });
    }
}
