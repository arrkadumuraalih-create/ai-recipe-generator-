
export default async (request) => {
    // Allow only POST requests
    if (request.method !== "POST") {
        return Response.json(
            { error: "Only POST requests are allowed." },
            { status: 405 }
        );
    }

    try {
        // Get ingredients from the website
        const { ingredients } = await request.json();

        if (
            typeof ingredients !== "string" ||
            ingredients.trim().length === 0
        ) {
            return Response.json(
                { error: "Please enter your ingredients." },
                { status: 400 }
            );
        }

        if (ingredients.length > 1000) {
            return Response.json(
                { error: "Please enter fewer ingredients." },
                { status: 400 }
            );
        }

        // Get the private Gemini API key from Netlify
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return Response.json(
                { error: "Gemini API key is missing in Netlify settings." },
                { status: 500 }
            );
        }

        // Send request to Gemini AI
        const aiResponse = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `
You are a helpful AI recipe generator.

Create one simple recipe using these ingredients:
${ingredients}

Include:
1. Recipe name
2. Preparation time
3. Cooking time
4. Servings
5. Required ingredients and quantities
6. Numbered cooking instructions
7. Helpful cooking tips

Mention any additional ingredients needed.
Use clear and beginner-friendly language.
`
                                }
                            ]
                        }
                    ]
                })
            }
        );

        // Read the AI response
        const responseText = await aiResponse.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            return Response.json(
                { error: "Gemini returned an invalid response." },
                { status: 502 }
            );
        }

        // Show the actual API error if Gemini rejects the request
        if (!aiResponse.ok) {
            return Response.json(
                {
                    error: data.error?.message ||
                        "Gemini API request failed."
                },
                { status: 502 }
            );
        }

        // Extract generated recipe
        const recipe = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("\n");

        if (!recipe) {
            return Response.json(
                { error: "Gemini did not return a recipe. Try again." },
                { status: 502 }
            );
        }

        // Send recipe to the website
        return Response.json({
            success: true,
            recipe: recipe
        });

    } catch (error) {
        console.error("Recipe generation error:", error);

        return Response.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
};
