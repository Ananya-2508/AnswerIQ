
require("dotenv").config();

async function checkModels() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );

    const data = await response.json();

    if (!response.ok) {
      console.log("API Error:", data);
      return;
    }

    const models = data.models || [];

    console.log("\nAVAILABLE GEMINI MODELS:\n");

    models
      .filter(model =>
        model.supportedGenerationMethods?.includes("generateContent")
      )
      .forEach(model => {
        console.log("Model:", model.name);
        console.log("Methods:", model.supportedGenerationMethods);
        console.log("--------------------------");
      });

  } catch (error) {
    console.error(error);
  }
}

checkModels();
