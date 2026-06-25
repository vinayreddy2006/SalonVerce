import { GoogleGenAI } from '@google/genai';
import ErrorResponse from '../utils/errorResponse.js';
import Salon from '../models/Salon.js';
import Review from '../models/Review.js';

// Initialize Gemini API
const getAiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ErrorResponse('Gemini API Key is missing', 500);
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
};

// @desc    Summarize reviews for a salon
// @route   GET /api/ai/summarize/:salonId
// @access  Public
export const summarizeReviews = async (req, res, next) => {
  try {
    const salonId = req.params.salonId;
    const salon = await Salon.findById(salonId);
    
    if (!salon) {
      return next(new ErrorResponse(`No salon found with the id of ${salonId}`, 404));
    }

    const reviews = await Review.find({ salon: salonId }).limit(20); // Get latest 20 reviews

    if (reviews.length === 0) {
      return res.status(200).json({
        success: true,
        data: 'Not enough reviews to summarize yet.'
      });
    }

    const reviewTexts = reviews.map(r => `Rating: ${r.rating}/5 - ${r.comment}`).join('\n');
    const prompt = `You are an AI assistant for a premium salon booking app called SalonVerse. Please summarize the following customer reviews for the salon named "${salon.name}". Highlight the main strengths, common complaints (if any), and provide a brief overall sentiment in a professional, easy-to-read paragraph. Don't mention that you are an AI. Reviews:\n${reviewTexts}`;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const summary = response.text;

    // Optional: save the summary to the salon model
    salon.aiSummary = summary;
    await salon.save();

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Chat with AI Beauty Assistant
// @route   POST /api/ai/chat
// @access  Public
export const aiChatbot = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;

    if (!message) {
      return next(new ErrorResponse('Please provide a message', 400));
    }

    const systemInstruction = `You are a helpful, professional, and elegant AI Beauty Assistant for an app called SalonVerse in Hyderabad. 
You provide beauty tips, hairstyle recommendations, skincare advice, and help users understand salon services.
Keep your answers concise, friendly, and formatted nicely. Do not provide medical advice.`;

    const ai = getAiClient();
    const formattedHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
      }
    });
    
    // send past history manually, as standard SDK chat history initialization is sometimes complex
    // to simplify, we can just construct a prompt with history
    let conversationContext = systemInstruction + '\n\n';
    history.forEach(msg => {
      conversationContext += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
    });
    conversationContext += `User: ${message}\nAssistant:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: conversationContext,
    });

    res.status(200).json({
      success: true,
      data: response.text
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Smart Search Salons
// @route   POST /api/ai/smart-search
// @access  Public
export const smartSearch = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (!query) {
      return next(new ErrorResponse('Please provide a search query', 400));
    }

    // Get all salons with basic info
    const salons = await Salon.find().populate('services', 'name category description price');
    
    // Construct data string for AI
    const salonData = salons.map(s => {
      const servicesStr = s.services.map(srv => `${srv.name} (${srv.category}) - $${srv.price}`).join(', ');
      return `ID: ${s._id} | Name: ${s.name} | Location: ${s.address.city}, ${s.address.street} | Services: ${servicesStr}`;
    }).join('\n');

    const prompt = `You are a smart search engine for SalonVerse. A user is searching for: "${query}".
Here is the list of available salons and their services:
${salonData}

Based strictly on the user's query, return a JSON array of objects. Each object should have the 'id' of the salon, 'name' of the salon, and a brief 'reason' explaining why it matches the query. Only return valid JSON array without any markdown formatting like \`\`\`json. Return maximum 5 matches. If no match is found, return [].`;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let aiResponse = response.text;
    aiResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();

    let matchedSalons = [];
    try {
      matchedSalons = JSON.parse(aiResponse);
    } catch (parseErr) {
      console.error('Failed to parse AI response:', aiResponse);
      return res.status(200).json({
        success: true,
        data: []
      });
    }

    // Populate actual salon data for the matches
    const finalResults = [];
    for (const match of matchedSalons) {
      const salonDetails = await Salon.findById(match.id).select('name address images averageRating');
      if (salonDetails) {
        finalResults.push({
          salon: salonDetails,
          reason: match.reason
        });
      }
    }

    res.status(200).json({
      success: true,
      data: finalResults
    });
  } catch (err) {
    next(err);
  }
};
