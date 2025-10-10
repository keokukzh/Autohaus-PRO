import { GoogleGenAI, Type, Modality } from '@google/genai';
import { type Vehicle, type SalesStrategy, type MarketListing, type SocialMediaCampaign, type Todo, type VehicleDocument } from '../types';
import { apiPost } from './apiService';

// This file now acts as a client-side facade for the backend AI services.
// The direct Gemini API initialization is kept for functions not yet migrated
// or for potential future client-side-only functionalities.
// For production, all calls should go through the backend.

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });


// Utility to safely parse JSON
const safelyParseJSON = <T>(text: string): T | null => {
  try {
    // Attempt to find a JSON code block first. This is the most reliable.
    const jsonBlockMatch = text.match(/```json\n([\s\S]+?)\n```/);
    if (jsonBlockMatch && jsonBlockMatch[1]) {
      return JSON.parse(jsonBlockMatch[1]) as T;
    }

    // If no markdown block, search for the start of a JSON object `{` or array `[`
    // in the string and try parsing from there. This handles conversational text before the JSON.
    const firstBracket = text.indexOf('[');
    const firstBrace = text.indexOf('{');

    let startIndex = -1;

    // Find the earliest occurrence of `[` or `{`
    if (firstBracket !== -1 && firstBrace !== -1) {
      startIndex = Math.min(firstBracket, firstBrace);
    } else if (firstBracket !== -1) {
      startIndex = firstBracket;
    } else {
      startIndex = firstBrace;
    }

    if (startIndex !== -1) {
      const jsonString = text.substring(startIndex);
      return JSON.parse(jsonString) as T;
    }

    // This case should be rare if the above logic works.
    console.error("No JSON object or array found in the text.");
    return null;
  } catch (error) {
    console.error("Failed to parse JSON:", error);
    console.error("Original text:", text);
    return null;
  }
};


export const optimizeTextWithAI = async (vehicle: Vehicle, field: 'title' | 'description'): Promise<string> => {
    // This function will eventually call the backend:
    // const { optimizedText } = await apiPost('/ai/optimize-text', { vehicle, field });
    // return optimizedText;
    
    // Keeping client-side call for now to minimize changes outside the core request
    const prompt = `Optimiere den folgenden ${field === 'title' ? 'Titel' : 'Beschreibungstext'} für ein Inserat eines ${vehicle.make} ${vehicle.model} (Jahrgang ${vehicle.year}). Schreibe auf Deutsch und sei verkaufsfördernd, aber seriös. Gib nur den optimierten Text zurück, ohne zusätzliche Einleitung oder Kommentare.
    
Originaltext:
${vehicle[field]}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
};

export const optimizeFeaturesWithAI = async (vehicle: Vehicle): Promise<string[]> => {
    const prompt = `Basierend auf den folgenden Fahrzeugdaten für einen ${vehicle.make} ${vehicle.model} (Jahrgang ${vehicle.year}), schlage 5-7 relevante Merkmale oder Ausstattungsdetails vor, die für ein Inserat wichtig sind. Die aktuellen Merkmale sind: ${vehicle.features.join(', ')}. Gib nur die neuen Vorschläge zurück.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    features: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            }
        }
    });

    const result = safelyParseJSON<{ features: string[] }>(response.text);
    return result?.features || [];
};

export const extractVehicleDataFromImage = async (base64data: string, mimeType: string): Promise<Partial<Vehicle>> => {
    const imagePart = { inlineData: { data: base64data, mimeType } };
    const textPart = { text: "Analysiere den abgebildeten Schweizer Fahrzeugausweis und extrahiere die folgenden Daten: Marke (make), Modell (model), 1. Inverkehrssetzung (firstRegistration), Farbe (color). Gib das Ergebnis als JSON zurück." };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    make: { type: Type.STRING },
                    model: { type: Type.STRING },
                    firstRegistration: { type: Type.STRING },
                    color: { type: Type.STRING }
                }
            }
        }
    });
    
    const result = safelyParseJSON<Partial<Vehicle>>(response.text);
    return result || {};
};

export const generateVehicleImage = async (make: string, model: string, color: string): Promise<string> => {
    const prompt = `Professionelles Studiofoto eines ${color} ${make} ${model}, fotorealistisch, seitenansicht, weisser hintergrund.`;
    
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '16:9',
        },
    });

    return response.generatedImages[0].image.imageBytes;
};

export const extractVehicleDataFromScreenshot = async (base64data: string, mimeType: string): Promise<{ vehicleData: Partial<Vehicle>, thumbnailBase64: string | null }> => {
    const imagePart = { inlineData: { data: base64data, mimeType } };
    const textPart = { text: "Analysiere den Screenshot dieses Fahrzeug-Inserats. Extrahiere Marke, Modell, Jahrgang, Preis, Kilometerstand, Treibstoffart und Getriebe. Gib das Ergebnis als JSON zurück." };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    make: { type: Type.STRING },
                    model: { type: Type.STRING },
                    year: { type: Type.NUMBER },
                    price: { type: Type.NUMBER },
                    mileage: { type: Type.NUMBER },
                    fuelType: { type: Type.STRING },
                    transmission: { type: Type.STRING },
                }
            }
        }
    });

    const vehicleData = safelyParseJSON<Partial<Vehicle>>(response.text) || {};
    return { vehicleData, thumbnailBase64: null };
};

export const getMarketDataFromSwissPlatforms = async (query: Record<string, string>): Promise<{ listings: MarketListing[] }> => {
    return await apiPost<{ listings: MarketListing[] }>('/ai/market-data', { query });
};

export const generateSalesStrategy = async (vehicle: Vehicle): Promise<SalesStrategy> => {
    const prompt = `Erstelle eine kurze Verkaufsstrategie für einen ${vehicle.make} ${vehicle.model} (${vehicle.year}) mit ${vehicle.mileage}km für CHF ${vehicle.price}. 
    Gib das Ergebnis als JSON-Objekt mit den Schlüsseln "targetAudience" (string), "keySellingPoints" (array of strings) und "priceAssessment" (string) zurück.
    - targetAudience: Beschreibe die ideale Zielgruppe.
    - keySellingPoints: Liste 3-4 Hauptverkaufsargumente auf.
    - priceAssessment: Bewerte den Preis im Verhältnis zum Schweizer Markt (z.B. "fair", "attraktiv", "ambitioniert") und gib eine kurze Begründung.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    targetAudience: { type: Type.STRING },
                    keySellingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                    priceAssessment: { type: Type.STRING }
                }
            }
        }
    });

    const strategy = safelyParseJSON<SalesStrategy>(response.text);
    return strategy || { targetAudience: 'Fehler bei der Analyse.', keySellingPoints: [], priceAssessment: '' };
};

export const generateSocialCaption = async (vehicle: Vehicle): Promise<string> => {
    const prompt = `Erstelle einen kurzen, ansprechenden Social Media Post (Instagram/Facebook) für diesen ${vehicle.make} ${vehicle.model} (${vehicle.year}) für CHF ${vehicle.price}.
    Inkludiere relevante Hashtags. Sprich auf Deutsch (Du-Form).
    Fahrzeug-Titel: ${vehicle.title}
    Merkmale: ${vehicle.features.join(', ')}
    Gib nur den Text für den Post zurück.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
};

export const generateSocialImage = async (base64data: string, mimeType: string, prompt: string): Promise<string> => {
    const imagePart = { inlineData: { data: base64data, mimeType } };
    const textPart = { text: prompt };
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    
    const imageContent = response.candidates?.[0]?.content.parts.find(part => part.inlineData);
    if (imageContent?.inlineData) {
        return imageContent.inlineData.data;
    }
    throw new Error("Konnte kein Bild von der KI generieren.");
};

export const generateSocialVideo = async (
    base64data: string, 
    mimeType: string, 
    prompt: string,
    onProgress: (status: string) => void
): Promise<string> => { // Returns object URL
    onProgress('Starte Video-Generierung... Dieser Prozess ist rechenintensiv.');
    
    let operation = await ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: prompt,
      image: {
        imageBytes: base64data,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1
      }
    });

    onProgress('Die KI komponiert Ihr Video. Dies kann einige Minuten dauern...');

    const reassuringMessages = [
        'Analysiere Bildinhalte und Prompt...',
        'Erstelle ein visuelles Storyboard...',
        'Rendere die ersten Frames des Videos...',
        'Füge dynamische Bewegungen hinzu...',
        'Optimiere die visuellen Effekte...',
        'Fast fertig, der letzte Schliff wird angelegt...',
    ];
    let messageIndex = 0;

    while (!operation.done) {
      onProgress(reassuringMessages[messageIndex % reassuringMessages.length]);
      messageIndex++;
      await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
      operation = await ai.operations.getVideosOperation({operation: operation});
    }
    
    onProgress('Video erfolgreich generiert!');

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Konnte kein Video von der KI generieren.");
    }
    
    onProgress('Lade finales Video herunter...');

    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Fehler beim Herunterladen des generierten Videos: ${errorText}`);
    }
    const videoBlob = await response.blob();
    const videoObjectURL = URL.createObjectURL(videoBlob);
    
    return videoObjectURL;
};


export const getSearchParamsFromQuery = async (query: string): Promise<Partial<Record<keyof Vehicle, string>>> => {
    const prompt = `Extrahiere die folgenden Suchparameter aus der Benutzeranfrage. Gib das Ergebnis als JSON zurück: make, model, year (max. Jahr), fuelType, transmission, mileage (max.), price (max.).
Anfrage: "${query}"`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    make: { type: Type.STRING },
                    model: { type: Type.STRING },
                    year: { type: Type.STRING },
                    fuelType: { type: Type.STRING },
                    transmission: { type: Type.STRING },
                    mileage: { type: Type.STRING },
                    price: { type: Type.STRING }
                }
            }
        }
    });

    return safelyParseJSON(response.text) || {};
};

export const generatePurchaseInsights = async (query: string): Promise<string> => {
    const prompt = `Basierend auf der folgenden Suchanfrage für ein Auto in der Schweiz, gib eine kurze, hilfreiche Markteinschätzung in 1-2 Sätzen. Sei professionell und informativ. Erwähne keine spezifischen Preise, sondern allgemeine Marktbedingungen. Sprich Deutsch.

Anfrage: "${query}"`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
};

export const generateSocialMediaCampaign = async (vehicle: Vehicle): Promise<SocialMediaCampaign> => {
    const prompt = `Erstelle eine 3-stufige Social-Media-Kampagne für einen ${vehicle.make} ${vehicle.model} (${vehicle.year}).
    Die Kampagne soll die Spannung steigern.
    Stufe 1: "Ankündigung" (ein kurzer Teaser).
    Stufe 2: "Enthüllung" (der Haupt-Post mit den wichtigsten Verkaufsargumenten).
    Stufe 3: "Detailfokus" (ein Post, der ein besonderes Merkmal hervorhebt).
    
    Gib für jeden Post einen 'caption' (Text auf Deutsch, Du-Form, mit Hashtags) und einen 'imageSuggestion' (Vorschlag für das Bild) zurück.
    
    Fahrzeugdetails:
    - Titel: ${vehicle.title}
    - Preis: CHF ${vehicle.price.toLocaleString('de-CH')}
    - Merkmale: ${vehicle.features.join(', ')}
    
    Gib das Ergebnis als JSON-Objekt zurück.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    posts: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                stage: { type: Type.STRING },
                                caption: { type: Type.STRING },
                                imageSuggestion: { type: Type.STRING }
                            },
                            required: ['stage', 'caption', 'imageSuggestion']
                        }
                    }
                },
                 required: ['posts']
            }
        }
    });

    const campaign = safelyParseJSON<SocialMediaCampaign>(response.text);
    return campaign || { posts: [] };
};

export const extractVehicleDataFromText = async (text: string, titleHint: string): Promise<Partial<Vehicle>> => {
    const prompt = `Analysiere den folgenden Text aus einem Fahrzeuginserat oder einer Notiz. Extrahiere die strukturierten Daten.
Der Dateiname war "${titleHint}", was Hinweise auf Marke und Modell geben kann.
Extrahiere: Marke (make), Modell (model), Titel (title), Beschreibung (description), Preis (price, als Zahl), Kilometerstand (mileage, als Zahl), Erstzulassung (firstRegistration, als string z.B. '03.2022'), Farbe (color), Treibstoffart (fuelType: 'Benzin', 'Diesel', 'Hybrid', oder 'Elektro'), Getriebe (transmission: 'Automatik' oder 'Manuell'), und eine Liste von Merkmalen/Ausstattung (features, als array of strings).
Gib das Ergebnis als JSON zurück. Wenn ein Wert nicht gefunden wird, lasse das Feld weg.

Text:
---
${text}
---`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    make: { type: Type.STRING, description: 'Marke des Fahrzeugs, z.B. Audi' },
                    model: { type: Type.STRING, description: 'Modell des Fahrzeugs, z.B. RS6' },
                    title: { type: Type.STRING, description: 'Vollständiger Titel des Inserats' },
                    description: { type: Type.STRING, description: 'Eine kurze, prägnante Beschreibung' },
                    price: { type: Type.NUMBER, description: 'Preis als ganze Zahl' },
                    mileage: { type: Type.NUMBER, description: 'Kilometerstand als ganze Zahl' },
                    firstRegistration: { type: Type.STRING, description: 'Datum der ersten Zulassung, z.B. "03.2022"' },
                    color: { type: Type.STRING, description: 'Farbe des Fahrzeugs' },
                    fuelType: { type: Type.STRING, enum: ['Benzin', 'Diesel', 'Hybrid', 'Elektro'] },
                    transmission: { type: Type.STRING, enum: ['Automatik', 'Manuell'] },
                    features: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: 'Liste von Ausstattungsmerkmalen'
                    },
                }
            }
        }
    });
    
    const result = safelyParseJSON<Partial<Vehicle>>(response.text);
    return result || {};
};

export const generateToDoListForVehicle = async (vehicle: Vehicle): Promise<Omit<Todo, 'id' | 'completed'>[]> => {
    const prompt = `Erstelle eine To-Do-Liste mit 3-4 wichtigen, umsetzbaren Aufgaben für die Verkaufsaufbereitung eines ${vehicle.make} ${vehicle.model} (${vehicle.year}).
    Gib das Ergebnis als JSON-Array von Objekten zurück, jedes mit einem "text"-Feld (string).
    Beispiele: "Professionelle Aussen- und Innenreinigung durchführen", "Fahrzeug für Fotoshooting vorbereiten", "Technischen Check in der Werkstatt durchführen lassen".`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    todos: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                text: { type: Type.STRING }
                            },
                             required: ['text']
                        }
                    }
                },
                required: ['todos']
            }
        }
    });

    const result = safelyParseJSON<{ todos: Omit<Todo, 'id' | 'completed'>[] }>(response.text);
    return result?.todos || [];
};

export const chatWithVehicleDocuments = async (question: string, documents: VehicleDocument[]): Promise<string> => {
    const systemInstruction = `Du bist ein präziser Assistent für einen Autohändler. Beantworte die Frage des Benutzers ausschließlich auf der Grundlage der bereitgestellten Dokumenteninhalte. Wenn die Antwort in den Dokumenten nicht zu finden ist, antworte mit "Diese Information konnte ich in den bereitgestellten Dokumenten nicht finden.". Zitiere wenn möglich den Namen des Dokuments, aus dem die Information stammt.`;

    const documentParts: any[] = documents.flatMap(doc => {
        const header = { text: `\n\n--- DOKUMENT: ${doc.name} ---\n` };
        if (doc.mimeType.startsWith('image/')) {
            return [
                header,
                { inlineData: { data: doc.content.split(',')[1], mimeType: doc.mimeType } }
            ];
        } else if (doc.mimeType === 'text/plain') {
            return [
                header,
                { text: doc.content }
            ];
        }
        return [];
    });

    const parts = [
        { text: `Frage: "${question}"\n\n--- KONTEXT ---` },
        ...documentParts
    ];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: parts },
        config: {
            systemInstruction: systemInstruction,
        }
    });

    return response.text.trim();
};