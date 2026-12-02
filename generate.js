
export default async (request) => {
    if (request.method !== "POST") {
        return Response.json(
            { error: "Only POST requests are allowed." },
            { status: 405 }
        );
    }

    try {
        const { ingredients } = await request.json();

        if (!ingredients || typeof ingredients !== "string") {
            return Response.json(
                { error: "Please enter your ingredients." },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return Response.json(
                { error: "Gemini API key is not configured." },
                { status: 500 }
            );
        }

        const aiResponse = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Create one simple recipe using these ingredients: ${ingredients}. Include recipe name, preparation time, ingredients, and numbered cooking steps. Mention any extra ingredients needed.`
                        }]
                    }]
                })
            }
        );

        const data = await aiResponse.json();

        if (!aiResponse.ok) {
            return Response.json(
                { error: "AI service error. Please check your API setup." },
                { status: 502 }
            );
        }

        const recipe =
            data.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("\n") || "No recipe was generated.";

        return Response.json({ recipe });

    } catch (error) {
        return Response.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
};
