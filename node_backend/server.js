require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Load API keys from environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Validate required environment variables
if (!OPENAI_API_KEY || !GEMINI_API_KEY) {
  console.error('Error: Missing required environment variables. Please check your .env file.');
  process.exit(1);
}

// Initialize AI clients
let openai;
let genAI;
let geminiModel;

try {
  openai = new OpenAI({ apiKey: OPENAI_API_KEY });
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  geminiModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
} catch (error) {
  console.error('Error initializing AI clients:', error.message);
  process.exit(1);
}

// Test API connectivity
async function testAPIs() {
    try {
        // Test OpenAI
        const openaiTest = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Test" }],
            max_tokens: 5
        });
        console.log("✅ OpenAI API connected successfully");
    } catch (error) {
        console.log("❌ OpenAI API error:", error.message);
    }
    
    // Test different Gemini models (using correct model names from API)
    const geminiModels = [
        "gemini-2.5-flash",
        "gemini-2.0-flash-001", 
        "gemini-2.5-flash-lite",
        "gemini-flash-latest",
        "gemini-2.0-flash"
    ];
    let geminiWorking = false;
    
    for (const modelName of geminiModels) {
        try {
            const testModel = genAI.getGenerativeModel({ model: modelName });
            const geminiTest = await testModel.generateContent("Test");
            console.log(`✅ Gemini API connected successfully with model: ${modelName}`);
            geminiWorking = true;
            // Update the global model to the working one
            global.workingGeminiModel = testModel;
            break;
        } catch (error) {
            console.log(`❌ Gemini API error with ${modelName}:`, error.message);
        }
    }
    
    if (!geminiWorking) {
        console.log("❌ All Gemini models failed. Using fallback system.");
    }
}

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Ensure data directory exists
const dataDir = path.join(__dirname, '../backend/data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize data files if they don't exist
const savedPromptsFile = path.join(dataDir, 'saved_prompts.json');

if (!fs.existsSync(savedPromptsFile)) {
    fs.writeFileSync(savedPromptsFile, JSON.stringify([], null, 2));
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Evolve prompt using AI
app.post('/evolve', async (req, res) => {
    try {
        const { originalPrompt, context, evolutionCount } = req.body;
        
        if (!originalPrompt || originalPrompt.trim() === '') {
            return res.status(400).json({ error: 'Original prompt is required' });
        }
        
        console.log('Starting prompt evolution for:', originalPrompt.substring(0, 50) + '...');
        
        // Step 1: Rate the original prompt using Gemini
        const originalRating = await ratePrompt(originalPrompt, context);
        
        // Step 2: Generate evolved prompts using OpenAI
        const evolvedPrompts = await generateEvolvedPrompts(originalPrompt, context, evolutionCount);
        
        // Step 3: Rate each evolved prompt
        const ratedEvolvedPrompts = await Promise.all(
            evolvedPrompts.map(async (prompt, index) => {
                const rating = await ratePrompt(prompt, context);
                return {
                    text: prompt,
                    rating: rating.score,
                    improvements: rating.feedback,
                    version: index + 1
                };
            })
        );
        
        // Sort by rating (highest first)
        ratedEvolvedPrompts.sort((a, b) => b.rating - a.rating);
        
        res.json({
            success: true,
            originalPrompt: originalPrompt,
            originalRating: originalRating.score,
            originalFeedback: originalRating.feedback,
            evolvedPrompts: ratedEvolvedPrompts,
            message: 'Prompt evolution completed successfully'
        });
        
    } catch (error) {
        console.error('Error during prompt evolution:', error);
        res.status(500).json({ 
            error: 'Failed to evolve prompt',
            details: error.message
        });
    }
});

// Rate a prompt using AI
async function ratePrompt(prompt, context = '') {
    const ratingPrompt = `
Rate the following AI prompt on a scale of 1-10 and provide constructive feedback.

Prompt: "${prompt}"
${context ? `Context: ${context}` : ''}

Please provide:
1. A numerical rating from 1-10 (where 10 is excellent)
2. Specific feedback on what works well and what could be improved
3. Suggestions for enhancement

Format your response as:
RATING: [number]/10
FEEDBACK: [detailed feedback]
    `;
    
    // Try Gemini first (use working model if available)
    try {
        const modelToUse = global.workingGeminiModel || geminiModel;
        const result = await modelToUse.generateContent(ratingPrompt);
        const response = await result.response;
        const text = response.text();
        
        console.log('Gemini rating response:', text.substring(0, 200) + '...');
        
        // Parse the response
        const ratingMatch = text.match(/RATING:\s*(\d+(?:\.\d+)?)/i);
        const feedbackMatch = text.match(/FEEDBACK:\s*([\s\S]*?)(?:\n\n|\n[A-Z]+:|$)/i);
        
        const score = ratingMatch ? parseFloat(ratingMatch[1]) : 5.0;
        const feedback = feedbackMatch ? feedbackMatch[1].trim() : 'No specific feedback provided.';
        
        console.log(`Gemini rating: ${score}/10`);
        return { score: Math.min(10, Math.max(1, score)), feedback };
        
    } catch (error) {
        console.log('Gemini rating failed:', error.message);
        console.log('Trying OpenAI...');
        
        // Fallback to OpenAI
        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert prompt engineer. Rate prompts and provide constructive feedback."
                    },
                    {
                        role: "user",
                        content: ratingPrompt
                    }
                ],
                max_tokens: 300,
                temperature: 0.3
            });
            
            const text = completion.choices[0].message.content;
            
            // Parse the response
            const ratingMatch = text.match(/RATING:\s*(\d+(?:\.\d+)?)/i);
            const feedbackMatch = text.match(/FEEDBACK:\s*([\s\S]*?)(?:\n\n|\n[A-Z]+:|$)/i);
            
            const score = ratingMatch ? parseFloat(ratingMatch[1]) : 5.0;
            const feedback = feedbackMatch ? feedbackMatch[1].trim() : 'No specific feedback provided.';
            
            return { score: Math.min(10, Math.max(1, score)), feedback };
            
        } catch (openaiError) {
            console.error('Error rating prompt with both APIs:', openaiError);
            return generateIntelligentRating(prompt, context);
        }
    }
}

// Intelligent fallback rating system
function generateIntelligentRating(prompt, context = '') {
    let score = 5.0;
    let feedback = '';
    
    const promptLower = prompt.toLowerCase();
    
    // Analyze prompt quality factors
    const hasSpecificity = prompt.length > 50 && !promptLower.includes('simple') && !promptLower.includes('basic');
    const hasContext = context && context.length > 0;
    const hasStructure = prompt.includes('?') || prompt.includes(':') || prompt.includes('please');
    const hasDetails = promptLower.includes('detailed') || promptLower.includes('specific') || promptLower.includes('example');
    const hasClarity = !promptLower.includes('urgent') && !promptLower.includes('quick') && prompt.length > 20;
    
    // Calculate base score
    if (hasSpecificity) score += 1.5;
    if (hasContext) score += 1.0;
    if (hasStructure) score += 1.0;
    if (hasDetails) score += 1.5;
    if (hasClarity) score += 1.0;
    
    // Generate feedback based on analysis
    const improvements = [];
    if (!hasSpecificity) improvements.push('Add more specific details and requirements');
    if (!hasContext) improvements.push('Provide more context about your use case');
    if (!hasStructure) improvements.push('Structure your request more clearly');
    if (!hasDetails) improvements.push('Include examples or specific criteria');
    if (!hasClarity) improvements.push('Make your request clearer and more detailed');
    
    if (improvements.length === 0) {
        feedback = 'This is a well-structured prompt with good specificity and clarity. Consider adding more context or examples for even better results.';
    } else {
        feedback = `Good foundation! To improve: ${improvements.join(', ')}.`;
    }
    
    return { 
        score: Math.min(10, Math.max(1, score)), 
        feedback: feedback || 'Prompt shows potential but could benefit from more specificity and structure.'
    };
}

// Generate evolved prompts using AI
async function generateEvolvedPrompts(originalPrompt, context, count) {
    const evolutionPrompt = `
You are an expert prompt engineer. Your task is to understand the CORE INTENT behind this prompt and create ${count} completely different approaches that achieve the same underlying goal.

Original Prompt: "${originalPrompt}"
${context ? `Context: ${context}` : ''}

IMPORTANT: Don't just add words to the original prompt. Understand what the user is TRYING TO ACCOMPLISH and create fundamentally different ways to achieve that same goal.

For each evolved version, use a COMPLETELY DIFFERENT STRATEGY:

1. **Analytical/Data-Driven**: Focus on metrics, analysis, systematic evaluation
2. **Creative/Artistic**: Emphasize imagination, storytelling, artistic expression
3. **Technical/Precise**: Include specifications, parameters, technical requirements
4. **Educational/Tutorial**: Structure as learning with examples, explanations, step-by-step
5. **Problem-Solving/Strategic**: Frame as challenges with solutions and methodologies
6. **Comparative/Evaluative**: Focus on alternatives, trade-offs, comparisons
7. **Interactive/Engaging**: Design for dialogue, questions, collaborative approach

Each evolved prompt should:
- Address the SAME CORE INTENT as the original
- Use a FUNDAMENTALLY DIFFERENT approach
- Be SUBSTANTIALLY MORE EFFECTIVE
- Be COMPLETELY DIFFERENT from the original wording

Return ONLY the evolved prompts, one per line, without any numbering or labels.
    `;
    
    // Try Gemini first
    try {
        const modelToUse = global.workingGeminiModel || geminiModel;
        const result = await modelToUse.generateContent(evolutionPrompt);
        const response = await result.response;
        const text = response.text();
        
        console.log('Gemini evolution response:', text.substring(0, 300) + '...');
        
        const evolvedPrompts = text.split('\n')
            .map(p => p.trim())
            .filter(p => p.length > 0 && !p.match(/^\d+\./))
            .slice(0, count);
        
        if (evolvedPrompts.length >= count) {
            console.log(`Gemini generated ${evolvedPrompts.length} evolved prompts`);
            return evolvedPrompts.slice(0, count);
        }
        
        // If not enough, try to generate more
        const additionalPrompts = await generateAdditionalPrompts(originalPrompt, context, count - evolvedPrompts.length);
        evolvedPrompts.push(...additionalPrompts);
        
        return evolvedPrompts.slice(0, count);
        
    } catch (error) {
        console.log('Gemini evolution failed:', error.message);
        console.log('Trying OpenAI...');
        
        // Fallback to OpenAI
        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert prompt engineer specializing in creating highly effective AI prompts. Focus on clarity, specificity, and actionable instructions. Generate completely different approaches to the same core idea."
                    },
                    {
                        role: "user",
                        content: evolutionPrompt
                    }
                ],
                max_tokens: 2000,
                temperature: 0.9
            });
            
            const response = completion.choices[0].message.content;
            const evolvedPrompts = response.split('\n')
                .map(p => p.trim())
                .filter(p => p.length > 0 && !p.match(/^\d+\./))
                .slice(0, count);
            
            // If we don't have enough prompts, generate more
            if (evolvedPrompts.length < count) {
                const additionalPrompts = await generateAdditionalPrompts(originalPrompt, context, count - evolvedPrompts.length);
                evolvedPrompts.push(...additionalPrompts);
            }
            
            return evolvedPrompts.slice(0, count);
            
        } catch (openaiError) {
            console.error('Error generating evolved prompts with both APIs:', openaiError);
            // Fallback: return intelligent variations
            return generateFallbackPrompts(originalPrompt, count);
        }
    }
}

// Generate additional prompts if needed
async function generateAdditionalPrompts(originalPrompt, context, needed) {
    try {
        const additionalPrompt = `
Create ${needed} more evolved versions of this prompt with different approaches:

Original: "${originalPrompt}"
${context ? `Context: ${context}` : ''}

Focus on different aspects like:
- Technical precision
- Creative approaches
- Step-by-step breakdowns
- Role-based instructions

Return only the prompts, one per line.
        `;
        
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: additionalPrompt }],
            max_tokens: 1000,
            temperature: 0.9
        });
        
        const response = completion.choices[0].message.content;
        return response.split('\n')
            .map(p => p.trim())
            .filter(p => p.length > 0)
            .slice(0, needed);
            
    } catch (error) {
        console.error('Error generating additional prompts:', error);
        return [];
    }
}

// Intelligent fallback prompt generation
function generateFallbackPrompts(originalPrompt, count) {
    const prompt = originalPrompt.toLowerCase();
    
    // Analyze the core intent
    const isStory = prompt.includes('story') || prompt.includes('narrative') || prompt.includes('tale');
    const isCode = prompt.includes('code') || prompt.includes('program') || prompt.includes('function') || prompt.includes('script');
    const isAnalysis = prompt.includes('analyze') || prompt.includes('analysis') || prompt.includes('examine');
    const isExplanation = prompt.includes('explain') || prompt.includes('how') || prompt.includes('what') || prompt.includes('why');
    const isCreative = prompt.includes('creative') || prompt.includes('design') || prompt.includes('art') || prompt.includes('write');
    const isTechnical = prompt.includes('technical') || prompt.includes('system') || prompt.includes('architecture') || prompt.includes('algorithm');
    const isBusiness = prompt.includes('business') || prompt.includes('marketing') || prompt.includes('strategy') || prompt.includes('plan');
    
    const variations = [];
    
    if (isStory) {
        variations.push(
            `Create a compelling narrative with rich character development, vivid settings, and engaging plot progression. Focus on: ${originalPrompt}`,
            `Write a story that explores deep themes and emotions while maintaining: ${originalPrompt}. Include dialogue, sensory details, and character motivations.`,
            `Develop a multi-layered story with subplots and character arcs centered around: ${originalPrompt}. Ensure proper pacing and narrative structure.`
        );
    } else if (isCode) {
        variations.push(
            `Write clean, efficient, and well-documented code for: ${originalPrompt}. Include error handling, comments, and best practices.`,
            `Create a robust implementation with proper architecture, testing considerations, and scalability for: ${originalPrompt}`,
            `Develop a comprehensive solution with modular design, input validation, and performance optimization for: ${originalPrompt}`
        );
    } else if (isAnalysis) {
        variations.push(
            `Conduct a thorough analysis with data-driven insights, multiple perspectives, and actionable recommendations for: ${originalPrompt}`,
            `Provide a comprehensive examination with statistical evidence, trend analysis, and strategic implications of: ${originalPrompt}`,
            `Analyze systematically with clear methodology, supporting evidence, and detailed conclusions about: ${originalPrompt}`
        );
    } else if (isExplanation) {
        variations.push(
            `Explain comprehensively with clear examples, step-by-step breakdown, and practical applications of: ${originalPrompt}`,
            `Provide a detailed explanation with visual analogies, real-world examples, and common misconceptions about: ${originalPrompt}`,
            `Clarify thoroughly with beginner-friendly language, advanced concepts, and practical implementation of: ${originalPrompt}`
        );
    } else if (isCreative) {
        variations.push(
            `Create an innovative and original approach with artistic flair and unique perspective for: ${originalPrompt}`,
            `Design a creative solution with aesthetic considerations, user experience focus, and innovative thinking for: ${originalPrompt}`,
            `Develop a creative concept with artistic vision, practical implementation, and engaging presentation of: ${originalPrompt}`
        );
    } else if (isTechnical) {
        variations.push(
            `Provide a technical deep-dive with specifications, implementation details, and technical considerations for: ${originalPrompt}`,
            `Create a technical solution with system architecture, performance metrics, and scalability planning for: ${originalPrompt}`,
            `Develop a technical approach with detailed specifications, best practices, and optimization strategies for: ${originalPrompt}`
        );
    } else if (isBusiness) {
        variations.push(
            `Create a strategic business approach with market analysis, competitive advantages, and implementation roadmap for: ${originalPrompt}`,
            `Develop a business solution with ROI considerations, risk assessment, and growth potential for: ${originalPrompt}`,
            `Provide a comprehensive business strategy with stakeholder analysis, resource planning, and success metrics for: ${originalPrompt}`
        );
    } else {
        // Generic but intelligent variations
        variations.push(
            `Provide a comprehensive and detailed response with clear structure, examples, and actionable insights for: ${originalPrompt}`,
            `Create a thorough analysis with multiple perspectives, supporting evidence, and practical recommendations for: ${originalPrompt}`,
            `Develop a well-structured response with clear explanations, relevant examples, and step-by-step guidance for: ${originalPrompt}`,
            `Offer a detailed solution with best practices, common pitfalls, and optimization strategies for: ${originalPrompt}`,
            `Present a comprehensive approach with clear methodology, supporting rationale, and implementation guidance for: ${originalPrompt}`
        );
    }
    
    // Ensure we have enough variations
    while (variations.length < count) {
        variations.push(`Provide an alternative approach with unique insights and practical applications for: ${originalPrompt}`);
    }
    
    return variations.slice(0, count);
}

// Save a prompt
app.post('/save-prompt', (req, res) => {
    try {
        const { text, rating, improvements, isEvolved } = req.body;
        
        if (!text || text.trim() === '') {
            return res.status(400).json({ error: 'Prompt text is required' });
        }
        
        // Load existing saved prompts
        let savedPrompts = [];
        if (fs.existsSync(savedPromptsFile)) {
            const data = fs.readFileSync(savedPromptsFile, 'utf8');
            savedPrompts = JSON.parse(data);
        }
        
        // Create new saved prompt
        const newSavedPrompt = {
            id: Date.now(),
            text: text.trim(),
            rating: rating || 0,
            improvements: improvements || '',
            isEvolved: isEvolved || false,
            timestamp: new Date().toISOString()
        };
        
        // Add to saved prompts array
        savedPrompts.push(newSavedPrompt);
        
        // Save to file
        fs.writeFileSync(savedPromptsFile, JSON.stringify(savedPrompts, null, 2));
        
        res.json({ 
            success: true, 
            message: 'Prompt saved successfully',
            prompt: newSavedPrompt
        });
        
    } catch (error) {
        console.error('Error saving prompt:', error);
        res.status(500).json({ error: 'Failed to save prompt' });
    }
});

// Get saved prompts
app.get('/saved-prompts', (req, res) => {
    try {
        if (!fs.existsSync(savedPromptsFile)) {
            return res.json([]);
        }
        
        const data = fs.readFileSync(savedPromptsFile, 'utf8');
        const savedPrompts = JSON.parse(data);
        
        // Sort by timestamp (newest first)
        savedPrompts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        res.json(savedPrompts);
        
    } catch (error) {
        console.error('Error reading saved prompts:', error);
        res.status(500).json({ error: 'Failed to read saved prompts' });
    }
});

// Reset all data
app.post('/reset', (req, res) => {
    try {
        // Clear saved prompts
        fs.writeFileSync(savedPromptsFile, JSON.stringify([], null, 2));
        
        res.json({ 
            success: true, 
            message: 'All data has been reset successfully' 
        });
        
    } catch (error) {
        console.error('Error resetting data:', error);
        res.status(500).json({ error: 'Failed to reset data' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Prompt Evolution Engine server running on http://localhost:${PORT}`);
    console.log('✨ AI-powered prompt evolution with OpenAI and Gemini integration');
    console.log('🧬 Ready to evolve your prompts!');
    
    // Test API connectivity
    await testAPIs();
});