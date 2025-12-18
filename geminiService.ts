
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { swiggyService } from "./swiggyService";
import { authService } from "./authService";

const searchRestaurantsTool: FunctionDeclaration = {
  name: 'searchRestaurants',
  description: 'Search for restaurants on Swiggy based on name, cuisine, or general keyword.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: 'Search term like "burger" or "pizza"' },
      cuisine: { type: Type.STRING, description: 'Specific cuisine type like "Italian" or "North Indian"' }
    }
  }
};

const getMenuTool: FunctionDeclaration = {
  name: 'getMenu',
  description: 'Retrieve the food menu for a specific restaurant.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      restaurantId: { type: Type.STRING, description: 'The unique ID of the restaurant' }
    },
    required: ['restaurantId']
  }
};

const addMenuItemTool: FunctionDeclaration = {
  name: 'addMenuItem',
  description: 'Add a new item to a restaurant menu (Merchant tool).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      restaurantId: { type: Type.STRING },
      item: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          price: { type: Type.NUMBER },
          description: { type: Type.STRING },
          isVeg: { type: Type.BOOLEAN },
          category: { type: Type.STRING }
        },
        required: ['name', 'price', 'category']
      }
    },
    required: ['restaurantId', 'item']
  }
};

export async function chatWithAssistant(
  message: string, 
  history: { role: 'user' | 'model', content: string }[],
  user: any,
  onToolCall: (name: string, args: any) => void
) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = history.map(h => ({
    role: h.role,
    parts: [{ text: h.content }]
  }));
  contents.push({ role: 'user', parts: [{ text: message }] });

  const systemPrompt = `You are the Swiggy Assistant. User is logged in as ${user?.name || 'Guest'} (${user?.role || 'None'}).
  If they are a RESTAURANT_OWNER, you can help them manage their menu using addMenuItem.
  If they are a CUSTOMER, help them find food and place orders. 
  Always use tools when possible. Be helpful and professional.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: contents,
    config: {
      systemInstruction: systemPrompt,
      tools: [{
        functionDeclarations: [searchRestaurantsTool, getMenuTool, addMenuItemTool]
      }]
    }
  });

  const toolCalls = response.candidates?.[0]?.content?.parts?.filter(p => p.functionCall);
  
  if (toolCalls && toolCalls.length > 0) {
    const results = [];
    for (const part of toolCalls) {
      const call = part.functionCall!;
      onToolCall(call.name, call.args);
      
      let toolResult;
      if (call.name === 'searchRestaurants') {
        toolResult = await swiggyService.searchRestaurants(call.args.query, call.args.cuisine);
      } else if (call.name === 'getMenu') {
        toolResult = await swiggyService.searchRestaurants(); // Returns all for simulation
      } else if (call.name === 'addMenuItem') {
        toolResult = await swiggyService.addMenuItem(call.args.restaurantId, call.args.item);
      }
      
      results.push({
        functionResponse: {
          name: call.name,
          id: call.id,
          response: { result: toolResult }
        }
      });
    }

    const finalResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...contents,
        { role: 'model', parts: toolCalls },
        { role: 'user', parts: results }
      ]
    });

    return finalResponse.text || "Processed.";
  }

  return response.text || "I'm not sure.";
}
