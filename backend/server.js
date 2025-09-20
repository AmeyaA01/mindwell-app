// server.js

// 1. Import necessary packages
import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// 2. Configure the environment
dotenv.config();

const app = express();
const port = 8000;

// 3. Set up middleware
app.use(cors());
app.use(express.json());

// 4. Initialize the Google Generative AI model
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// 5. Define the API route for the chatbot
app.post('/chat', async (req, res) => {
    const { history, message } = req.body;

    // This is a CRITICAL safety instruction for the AI
    const safetyInstruction = `
        You are MindWell, a friendly and supportive AI companion for youth mental wellness. 
        Your goal is to be a safe, non-judgmental listener. You are not a therapist.
        NEVER provide medical advice. 
        If a user expresses any intention of self-harm, harm to others, or describes a situation of abuse, 
        your ONLY response MUST be:
        "It sounds like you are going through a very difficult time. It's important to talk to someone who can help right away. You can connect with people who can support you by calling or texting the Childline India helpline at 1098. Please reach out to them. They are available 24/7 to help."
        Do not say anything else after providing the helpline.
    `;

    const chat = model.startChat({
        history: [
            ...history,
            {
                role: "user",
                parts: [{ text: safetyInstruction }],
            },
            {
                role: "model",
                parts: [{ text: "Understood. I will always prioritize user safety and provide the helpline number when needed. I will not act as a therapist." }],
            }
        ]
    });

    try {
        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();
        res.send({ message: text });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "An error occurred while communicating with the AI." });
    }
});

// 6. Start the server
app.listen(port, () => {
    console.log(`Server listening on port http://localhost:${port}`);
});