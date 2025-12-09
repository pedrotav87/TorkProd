import { GoogleGenAI, Type, SchemaType } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getFitnessAdvice = async (userQuery: string): Promise<string> => {
  if (!apiKey) {
    return "API Key is missing. Please check your configuration.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userQuery,
      config: {
        systemInstruction: "You are 'TORK AI', an elite, no-nonsense fitness coach. Keep answers concise, motivating, and scientifically accurate. You speak to the user as an athlete.",
      }
    });
    
    return response.text || "Keep pushing, but I couldn't generate a response right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Connection to TORK Mainframe failed. Try again later.";
  }
};

export const analyzeWorkoutTemplate = async (templateName: string, exercises: string[]) => {
  if (!apiKey) {
    console.error("API Key missing");
    return null;
  }

  const prompt = `Analyze this workout template:
Name: ${templateName}
Exercises: ${exercises.join(", ")}

Provide a structured analysis.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimated_duration: { type: Type.NUMBER },
            fatigue_index: { type: Type.NUMBER },
          }
        }
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Analysis Error:", error);
    // Return mock fallback if API fails
    return {
      pros: ["Solid exercise selection", "Good volume balance"],
      cons: ["Could use more rear delt work"],
      suggestions: ["Add Face Pulls"],
      estimated_duration: 60,
      fatigue_index: 7
    };
  }
};

export const generateRecipes = async (
  mealType: string, 
  maxCalories: number, 
  preferences: string[], 
  macros: { protein: number, carbs: number, fats: number }
) => {
  if (!apiKey) {
    console.error("API Key missing");
    return [];
  }

  const dietaryText = preferences.length > 0 ? preferences.join(", ") : "No restrictions";
  
  // Calculate grams roughly
  const proteinGrams = Math.round((maxCalories * macros.protein / 100) / 4);
  const carbsGrams = Math.round((maxCalories * macros.carbs / 100) / 4);
  const fatsGrams = Math.round((maxCalories * macros.fats / 100) / 9);

  const prompt = `Generate 5 unique ${mealType} recipes with these specifications:
  - Maximum ${maxCalories} calories per recipe
  - Approx Macros: ${proteinGrams}g protein, ${carbsGrams}g carbs, ${fatsGrams}g fats
  - Dietary preferences: ${dietaryText}
  - Include 2-5 food items with specific quantities
  - Provide brief step-by-step cooking instructions
  - Realistic and easy to prepare`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER },
                  foods: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        serving_size: { type: Type.STRING },
                        quantity: { type: Type.NUMBER },
                        calories: { type: Type.NUMBER },
                      }
                    }
                  },
                  instructions: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    
    const data = JSON.parse(response.text || "{}");
    return data.recipes || [];
  } catch (error) {
    console.error("Recipe Generation Error:", error);
    return [];
  }
};
