import { Router } from 'express';
import * as geminiService from '../services/geminiService';
import { Vehicle, VehicleDocument } from '../types';

const router = Router();

const handleError = (res: any, error: unknown, defaultMessage: string) => {
    console.error(error);
    const message = error instanceof Error ? error.message : defaultMessage;
    res.status(500).json({ error: message });
};

router.post('/optimize-text', async (req, res) => {
    try {
        const { vehicle, field } = req.body;
        if (!vehicle || !field) return res.status(400).json({ error: 'Missing vehicle or field' });
        const optimizedText = await geminiService.optimizeTextWithAI(vehicle, field);
        res.json({ optimizedText });
    } catch (e) {
        handleError(res, e, 'Failed to optimize text');
    }
});

router.post('/optimize-features', async (req, res) => {
    try {
        const { vehicle } = req.body;
        if (!vehicle) return res.status(400).json({ error: 'Missing vehicle' });
        const features = await geminiService.optimizeFeaturesWithAI(vehicle);
        res.json({ features });
    } catch (e) {
        handleError(res, e, 'Failed to suggest features');
    }
});

router.post('/extract-from-image', async (req, res) => {
    try {
        const { base64data, mimeType } = req.body;
        if (!base64data || !mimeType) return res.status(400).json({ error: 'Missing image data' });
        const data = await geminiService.extractVehicleDataFromImage(base64data, mimeType);
        res.json(data);
    } catch (e) {
        handleError(res, e, 'Failed to extract data from image');
    }
});

router.post('/generate-image', async (req, res) => {
    try {
        const { make, model, color } = req.body;
        if (!make || !model || !color) return res.status(400).json({ error: 'Missing make, model, or color' });
        const imageBase64 = await geminiService.generateVehicleImage(make, model, color);
        res.json({ imageBase64 });
    } catch (e) {
        handleError(res, e, 'Failed to generate image');
    }
});

router.post('/extract-from-screenshot', async (req, res) => {
    try {
        const { base64data, mimeType } = req.body;
        if (!base64data || !mimeType) return res.status(400).json({ error: 'Missing screenshot data' });
        const data = await geminiService.extractVehicleDataFromScreenshot(base64data, mimeType);
        res.json(data);
    } catch (e) {
        handleError(res, e, 'Failed to extract data from screenshot');
    }
});

router.post('/market-data', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) return res.status(400).json({ error: 'Missing query' });
        const data = await geminiService.getMarketDataFromSwissPlatforms(query);
        res.json(data);
    } catch (e) {
        handleError(res, e, 'Failed to get market data');
    }
});

router.post('/sales-strategy', async (req, res) => {
    try {
        const { vehicle } = req.body;
        if (!vehicle) return res.status(400).json({ error: 'Missing vehicle' });
        const strategy = await geminiService.generateSalesStrategy(vehicle);
        res.json(strategy);
    } catch (e) {
        handleError(res, e, 'Failed to generate sales strategy');
    }
});

router.post('/generate-social-caption', async (req, res) => {
    try {
        const { vehicle } = req.body;
        if (!vehicle) return res.status(400).json({ error: 'Missing vehicle' });
        const caption = await geminiService.generateSocialCaption(vehicle);
        res.json({ caption });
    } catch (e) {
        handleError(res, e, 'Failed to generate social caption');
    }
});

router.post('/generate-social-image', async (req, res) => {
    try {
        const { base64data, mimeType, prompt } = req.body;
        if (!base64data || !mimeType || !prompt) return res.status(400).json({ error: 'Missing image data or prompt' });
        const imageBase64 = await geminiService.generateSocialImage(base64data, mimeType, prompt);
        res.json({ imageBase64 });
    } catch (e) {
        handleError(res, e, 'Failed to generate social image');
    }
});

router.post('/generate-social-video', async (req, res) => {
    try {
        const { base64data, mimeType, prompt } = req.body;
        if (!base64data || !mimeType || !prompt) return res.status(400).json({ error: 'Missing image data or prompt' });
        
        // This is a long-running operation. In a real-world scenario, you'd use web sockets or a job queue.
        // For this implementation, we'll use a long-polling simulation, but the client-side code expects a direct response.
        // We will perform the full operation here and send the final URL.
        const videoObjectURL = await geminiService.generateSocialVideo(base64data, mimeType, prompt, (status) => {
            console.log(`Video generation progress: ${status}`); // Log progress on the server
        });
        res.json({ videoObjectURL });

    } catch (e) {
        handleError(res, e, 'Failed to generate social video');
    }
});

router.post('/get-search-params', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) return res.status(400).json({ error: 'Missing query' });
        const params = await geminiService.getSearchParamsFromQuery(query);
        res.json(params);
    } catch (e) {
        handleError(res, e, 'Failed to get search params');
    }
});

router.post('/generate-purchase-insights', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) return res.status(400).json({ error: 'Missing query' });
        const insights = await geminiService.generatePurchaseInsights(query);
        res.json({ insights });
    } catch (e) {
        handleError(res, e, 'Failed to generate purchase insights');
    }
});

router.post('/generate-social-campaign', async (req, res) => {
    try {
        const { vehicle } = req.body;
        if (!vehicle) return res.status(400).json({ error: 'Missing vehicle' });
        const campaign = await geminiService.generateSocialMediaCampaign(vehicle);
        res.json(campaign);
    } catch (e) {
        handleError(res, e, 'Failed to generate social media campaign');
    }
});

router.post('/extract-from-text', async (req, res) => {
    try {
        const { text, titleHint } = req.body;
        if (!text || !titleHint) return res.status(400).json({ error: 'Missing text or titleHint' });
        const data = await geminiService.extractVehicleDataFromText(text, titleHint);
        res.json(data);
    } catch (e) {
        handleError(res, e, 'Failed to extract data from text');
    }
});

router.post('/generate-todos', async (req, res) => {
    try {
        const { vehicle } = req.body as { vehicle: Vehicle };
        if (!vehicle) return res.status(400).json({ error: 'Missing vehicle data' });
        const todos = await geminiService.generateToDoListForVehicle(vehicle);
        res.json({ todos });
    } catch (e) {
        handleError(res, e, 'Failed to generate To-Do list');
    }
});

router.post('/chat-with-documents', async (req, res) => {
    try {
        const { question, documents } = req.body as { question: string; documents: VehicleDocument[] };
        if (!question || !documents) return res.status(400).json({ error: 'Missing question or documents' });
        const answer = await geminiService.chatWithVehicleDocuments(question, documents);
        res.json({ answer });
    } catch (e) {
        handleError(res, e, 'Failed to chat with documents');
    }
});

export default router;