import { GoogleGenAI, Type } from "@google/genai";
import { Node, Edge } from '../types';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBracketLayout = async (prompt: string): Promise<{ nodes: Node[], edges: Edge[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a visual tournament bracket structure for: "${prompt}". 
      Return a JSON object with two arrays: 'nodes' and 'edges'.
      
      Requirements:
      1. 'nodes': Array of objects. Each must have:
         - id: unique string (e.g., "n1")
         - type: "rect" (for teams/matchups) or "winner" (for the final slot)
         - label: string (team name or placeholder like "Match 1")
         - x: number (approximate layout coordinate, grid based. 0-1000 range)
         - y: number (approximate layout coordinate. 0-800 range)
         - width: 120 (standard)
         - height: 50 (standard)
      2. 'edges': Array of objects. Each must have:
         - id: unique string
         - source: node id
         - target: node id
      
      Lay them out logically like a tournament bracket (left-to-right or converging to center).
      Use a strictly Valid JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  label: { type: Type.STRING },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  width: { type: Type.NUMBER },
                  height: { type: Type.NUMBER },
                },
                required: ["id", "type", "label", "x", "y"]
              }
            },
            edges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                },
                required: ["id", "source", "target"]
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      
      // Post-process to ensure defaults
      const nodes = data.nodes.map((n: any) => ({
        ...n,
        width: n.width || 120,
        height: n.height || 50,
        fill: '#111111',
        stroke: '#ef4444',
        color: '#ffffff'
      }));
      
      const edges = data.edges.map((e: any) => ({
        ...e,
        color: '#666666'
      }));

      return { nodes, edges };
    }
    throw new Error("No data returned from Gemini");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
