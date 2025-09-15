## Lead Scorer API
This backend service provides a powerful system for qualifying sales leads. It accepts product information and a list of leads via CSV, then scores each lead's buying intent using a hybrid approach of rule-based logic and AI-powered analysis. The data is permanently stored in a MongoDB database, and the AI provider can be easily switched.

## 🚀 Features
Permanent Storage: Uses MongoDB to store all offer details and lead data.

Flexible AI Integration: Easily switch between Google Gemini, OpenAI, and Groq for the AI scoring layer.

Hybrid Scoring Model: Combines a deterministic rule layer with nuanced AI reasoning for accurate lead qualification.

Bulk CSV Upload: Easily upload and process entire lists of leads.

Resilient API Calls: Includes automatic retry logic to handle temporary AI service outages.

JSON & CSV Output: Retrieve scored results in the format you need.

Unit Tested: The core rule-based logic is verified with Jest unit tests.

## 🔧 Setup & Installation
Follow these steps to get the server running locally.

1. Prerequisites

Node.js (v18 or newer recommended)

npm

A MongoDB Atlas account and connection string.

API keys for the AI services you wish to use (Gemini, OpenAI, or Groq).

2. Clone the Repository

Bash

git clone <your-repo-url>
cd lead-scorer-api
3. Install Dependencies

Bash

npm install
4. Configure Environment Variables
Create a .env file in the root of the project and add your credentials. You only need to provide the key for the AI provider you intend to use.

# .env

# --- Database ---
MONGODB_URI="your_mongodb_connection_string_here"

# --- AI Provider API Keys (add the one you want to use) ---
GEMINI_API_KEY="your_google_gemini_api_key"
OPENAI_API_KEY="your_openai_api_key"
GROQ_API_KEY="your_groq_api_key"
5. Start the Server

Bash

npm start
The server will connect to MongoDB and start on http://localhost:3000.

## ⚙️ API Usage Examples
This is the standard workflow for using the API.

### 1. Set the Offer Details
Endpoint: POST /api/offer

cURL Command:

Bash

curl -X POST http://localhost:3000/api/offer \
-H "Content-Type: application/json" \
-d '{
  "name": "AI Outreach Automation",
  "value_props": ["24/7 automated outreach", "6x more meetings booked"],
  "ideal_use_cases": ["B2B SaaS mid-market"]
}'
### 2. Upload Leads CSV
Endpoint: POST /api/leads/upload

cURL Command:

Bash

curl -X POST http://localhost:3000/api/leads/upload \
-F "leadsFile=@/path/to/your/leads.csv"
### 3. Run Scoring
Endpoint: POST /api/score

cURL Command:

Bash

curl -X POST http://localhost:3000/api/score
### 4. Get Results (JSON)
Endpoint: GET /api/results

cURL Command:

Bash

curl http://localhost:3000/api/results
### 5. Export Results (CSV)
Endpoint: GET /api/results/export

cURL Command:

Bash

curl http://localhost:3000/api/results/export -o scored_leads.csv
## ⚠️ Troubleshooting
Here are some common messages and errors you might see and what they mean.

### Error: "No new leads to score." (in Postman)
Meaning: This is expected behavior. It means you have already successfully scored all the leads in the database. The scoring engine is efficient and only processes leads that haven't been scored yet.

Solution: To score more leads, you must first upload a new CSV file using the POST /api/leads/upload endpoint.

### Error: "reasoning": "AI scoring failed due to an external service error." (in Results)
Meaning: This is a general error indicating the application could not get a successful response from the AI provider after several attempts.

Solution: Check your server console for a more detailed error log. The cause is usually one of the following:

Invalid API Key: Your key in the .env file is incorrect or missing.

Billing Issue: Your AI provider account has run out of credits (like with OpenAI's 429 Quota Exceeded error). You need to add a payment method on their website.

Temporary Outage: The AI service is temporarily overloaded (like with Google's 503 Service Unavailable error). The application will try to handle this automatically, but if it persists, you may need to wait a few minutes.

## 🧠 Scoring Logic Explained
The final score (0-100) is a sum of points from two layers.

### Rule Layer (Max 50 points)
Role Relevance (max 20 pts):

+20 points for decision-makers (e.g., "VP", "Head", "Director").

+10 points for influencers (e.g., "Manager", "Senior").

Industry Match (max 20 pts):

+20 points for an exact match to ideal_use_cases.

+10 points for an adjacent match (contains a key term like "SaaS").

Data Completeness (10 pts):

+10 points if all fields in the CSV row are present.

### AI Layer (Max 50 points)
AI Prompt: The AI is given the offer details and the lead's profile and asked to classify buying intent as High, Medium, or Low, and provide a 1-2 sentence explanation.

Point Mapping:

High = 50 points

Medium = 30 points

Low = 10 points

## 🔄 Switching AI Providers
This application is designed to easily switch between different AI models. To do this, you only need to change the code in one file: services/aiService.js.

Update your .env file with the correct API key for the provider you want to use.

Replace the content of services/aiService.js with the code block for your chosen provider (Google Gemini, OpenAI, or Groq).

Restart the server.

## 🧪 Running Tests
To run the Jest unit tests for the rule-based scoring engine, use:

Bash

npm test