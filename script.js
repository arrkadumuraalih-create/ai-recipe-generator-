
async function generateRecipe() {
    const ingredients = document
        .getElementById("ingredients")
        .value.trim();

    const result = document.getElementById("result");
    const button = document.getElementById("generateBtn");

    if (!ingredients) {
        result.textContent = "Please enter your ingredients.";
        return;
    }

    result.textContent = "Generating your recipe...";
    button.disabled = true;

    try {
        const response = await fetch("/.netlify/functions/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ingredients })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not generate recipe.");
        }

        result.textContent = data.recipe;
    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}
