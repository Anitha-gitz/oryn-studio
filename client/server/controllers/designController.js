
import { GoogleGenAI } from "@google/genai";

export const editRoomDesign = async (req, res) => {
  try {
    const { prompt } = req.body;

    // Validate uploaded image
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a room photo.",
      });
    }

    // Validate user instruction
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the changes you want.",
      });
    }

    // Validate Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    // Initialize Gemini
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Convert uploaded image to Base64
    const base64Image = req.file.buffer.toString("base64");

    const editingPrompt = `
      You are an expert professional interior designer
      and architectural visualization assistant.

      TASK:
      Edit the uploaded room photograph according to
      the client's exact instruction:

      "${prompt.trim()}"

      IMPORTANT DESIGN REQUIREMENTS:

      1. Preserve the original room structure and architecture.
      2. Maintain the original camera angle and perspective.
      3. Keep existing doors, windows, walls and room dimensions.
      4. Change only the elements requested by the client.
      5. Preserve other furniture and decorations unless
         the client requests changes.
      6. Use realistic materials, lighting, shadows and textures.
      7. Produce a photorealistic interior design photograph.

      The final result should look like a professionally
      renovated version of the original room, not a completely
      different room.
    `;

    // Generate the edited room image using Gemini
    const result = await ai.interactions.create({
      model: "gemini-3.1-flash-image",

      input: [
        {
          type: "text",
          text: editingPrompt,
        },
        {
          type: "image",
          mime_type: req.file.mimetype,
          data: base64Image,
        },
      ],

      response_format: {
        type: "image",
        aspect_ratio: "5:4",
        image_size: "2K",
      },
    });

    // Extract generated image
    const generatedImage = result.output_image;

    if (!generatedImage?.data) {
      throw new Error("Gemini did not return a generated image.");
    }

    const mimeType = generatedImage.mime_type || "image/png";

    console.log("Gemini room makeover generated successfully.");

    return res.status(200).json({
      success: true,
      message: "Your room makeover has been generated.",
      image: `data:${mimeType};base64,${generatedImage.data}`,
    });

  } catch (error) {
    console.error("Gemini image editing error:", error);

    const status = error.status || error.code;

    let message = "Unable to generate your room makeover. Please try again.";

    if (status === 400) {
      message = "Invalid image or request. Please try another room photo.";
    } else if (status === 401 || status === 403) {
      message = "Gemini authentication failed. Check your API key and permissions.";
    } else if (status === 429) {
      message = "Gemini API quota reached. Check your model's usage limits and billing.";
    } else if (status === 404) {
      message = "The requested Gemini image model is unavailable.";
    } else if (error.message?.includes("fetch failed")) {
      message = "Could not connect to Gemini. Check your internet connection.";
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
};
