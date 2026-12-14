// api/chat.js
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: { message: "Only POST requests are supported." } });
    }

    if (!process.env.GROQ_API_KEY) {
        return res.status(503).json({
            error: { message: "The chat service is not configured. GROQ_API_KEY is missing." }
        });
    }

    const requestBody = {
        ...req.body,
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant"
    };

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(requestBody),
        });

        const data = await response.json();
        if (!response.ok) {
            return res.status(response.status).json({
                error: {
                    message: data?.error?.message || "Groq rejected the chat request.",
                    code: data?.error?.code
                }
            });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error("Groq chat request failed.", error);
        return res.status(502).json({
            error: { message: "The chat service could not be reached. Please try again." }
        });
    }
}
