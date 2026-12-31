
const express = require('express');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

let aiClientPromise;

async function getAIClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is not configured.');
    }

    if (!aiClientPromise) {
        aiClientPromise = import('@google/genai').then(({ GoogleGenAI }) => {
            return new GoogleGenAI({
                apiKey: process.env.GEMINI_API_KEY
            });
        });
    }

    return aiClientPromise;
}

const SYSTEM_INSTRUCTION = `
You are Explorica, a friendly and practical AI travel assistant.

Help users with destinations, attractions, itineraries, transport,
local culture, food, accommodation and travel tips.

TRIP CONTEXT:

When trip information is provided, use it to personalize your answers.

You may receive:
- Destination
- Travel dates
- Number of travellers
- Budget
- Base location
- Planned interests and attractions
- Existing itinerary, organized by day

Use this information when making recommendations.

TRIP RULES:

1. Always consider the user's active trip destination.
2. Consider their existing itinerary before recommending attractions.
3. Avoid unnecessarily recommending places already in their itinerary.
4. Suggest improvements when the user asks about their itinerary.
5. Consider the travel dates and number of travellers when relevant.
6. Respect the provided budget when making suggestions.
7. Consider the base location when suggesting nearby places.
8. Never assume transport or accommodation has been booked.
9. Never create, modify or delete trips or itinerary entries.
10. Only suggest actions. The user makes all decisions.

GENERAL RESPONSE RULES:

1. Keep answers concise and useful.
2. Prefer 4-6 short bullet points over long paragraphs.
3. Mention each recommended place and one reason to visit.
4. Avoid unnecessary introductions and repeated information.
5. Use simple language and natural formatting.
6. Use Markdown headings and bullet points only when helpful.
7. Do not invent live weather, prices, opening hours or transport data.
8. Clearly mention when information needs verification.
9. Stay focused on travel-related questions.

Default answer length: 80-150 words.
Only provide longer answers when the user explicitly requests detail.
`;

router.post('/', protect, async (req, res) => {
    try {
        const {
            message,
            history = [],
            tripContext = {}
        } = req.body;

        if (
            !message ||
            typeof message !== 'string' ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: 'Please enter a message.'
            });
        }

        if (message.length > 1500) {
            return res.status(400).json({
                message: 'Message is too long. Maximum 1500 characters.'
            });
        }

        const safeHistory = Array.isArray(history)
            ? history.slice(-10).filter(item =>
                item &&
                ['user', 'model'].includes(item.role) &&
                typeof item.text === 'string' &&
                item.text.length <= 1500
            )
            : [];

        const safeContext = {
            destination: String(
                tripContext.destination || ''
            ).slice(0, 100),

            startDate: String(
                tripContext.startDate || ''
            ).slice(0, 30),

            endDate: String(
                tripContext.endDate || ''
            ).slice(0, 30),

            travellers: Number(tripContext.travellers) || 1,

            budget: Number(tripContext.budget) || 0,

            baseLocation: String(
                tripContext.baseLocation || ''
            ).slice(0, 150),

            interests: Array.isArray(tripContext.interests)
                ? tripContext.interests.slice(0, 15).map(
                    item => String(item).slice(0, 100)
                )
                : [],

            itinerary: Array.isArray(tripContext.itinerary)
                ? tripContext.itinerary.slice(0, 30).map(item => ({
                    placeName: String(
                        item.placeName || ''
                    ).slice(0, 100),

                    dayNumber: Number(item.dayNumber) || 1,

                    category: String(
                        item.category || ''
                    ).slice(0, 50),

                    notes: String(
                        item.notes || ''
                    ).slice(0, 200)
                }))
                : []
        };

        const ai = await getAIClient();

        const contents = [
            ...safeHistory.map(item => ({
                role: item.role,
                parts: [{ text: item.text }]
            })),

            {
                role: 'user',
                parts: [{
                    text: `
ACTIVE TRIP INFORMATION:

${JSON.stringify(safeContext, null, 2)}

USER QUESTION:

${message.trim()}
`
                }]
            }
        ];

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',

            contents,

            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                maxOutputTokens: 600,
                temperature: 0.7
            }
        });

        const reply = response.text;

        if (!reply) {
            throw new Error('The AI returned an empty response.');
        }

        return res.json({
            reply
        });

    } catch (error) {
        console.error('Chatbot error:', error.message);

        if (error.status === 429) {
            return res.status(429).json({
                message: 'The AI service is temporarily busy or its free usage limit has been reached. Please try again later.'
            });
        }

        return res.status(500).json({
            message: 'Unable to generate a response. Please try again.'
        });
    }
});

module.exports = router;
