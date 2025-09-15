const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });


const createPrompt = (lead, offer) => {
  return `
    Analyze the following prospect's buying intent for our product and classify it as High, Medium, or Low.
    Provide a 1-2 sentence explanation for your classification.

    **Our Product Offer**
    - Name: ${offer.name}
    - Key Value Propositions: ${offer.value_props.join(', ')}
    - Ideal Customer Profile / Use Cases: ${offer.ideal_use_cases.join(', ')}

    **Prospect Details**
    - Name: ${lead.name}
    - Role: ${lead.role}
    - Company: ${lead.company}
    - Industry: ${lead.industry}
    - Location: ${lead.location}
    - LinkedIn Bio: ${lead.linkedin_bio}

    **Your Task**
    Return your response in a simple "INTENT: [High/Medium/Low] REASON: [Your 1-2 sentence explanation]" format.
    Do not include any other text, greetings, or formatting.
    Example: "INTENT: High REASON: The prospect's role as Head of Growth in a B2B SaaS company aligns perfectly with our ideal customer profile."
  `;
};


const parseAiResponse = (aiResponse) => {
  const intentMatch = aiResponse.match(/INTENT:\s*(High|Medium|Low)/i);
  const reasonMatch = aiResponse.match(/REASON:\s*(.*)/i);

  const intent = intentMatch ? intentMatch[1] : 'Low'; // Default to Low if parsing fails
  const reasoning = reasonMatch ? reasonMatch[1].trim() : 'AI response could not be parsed.';

  return { intent, reasoning };
};


const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));


const getAiScore = async (lead, offer) => {
  const maxRetries = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const prompt = createPrompt(lead, offer);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const { intent, reasoning } = parseAiResponse(text);

      const scoreMap = {
        High: 50,
        Medium: 30,
        Low: 10,
      };

      return {
        aiPoints: scoreMap[intent] || 10,
        reasoning: reasoning,
      };
    } catch (error) {
      lastError = error;
      if (error.status === 503 && attempt < maxRetries) {
        console.warn(`AI service unavailable (attempt ${attempt}/${maxRetries}). Retrying in ${attempt * 2} seconds...`);
        await sleep(attempt * 2000); 
      } else {
        break;
      }
    }
  }

  
  console.error('AI scoring failed after multiple retries:', lastError);
  return {
    aiPoints: 10,
    reasoning: 'AI scoring failed due to a persistent external service error.',
  };
};

module.exports = { getAiScore };