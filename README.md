## Lead Scorer API
This backend service provides a powerful system for qualifying sales leads. It accepts product information and a list of leads via CSV, then scores each lead's buying intent using a hybrid approach of rule-based logic and AI-powered analysis. The data is permanently stored in a MongoDB database, and the AI provider can be easily switched.

## 🚀 Live API Endpoint
The backend for this project is hosted on Render and is publicly accessible at the following base URL:

https://lead-scorer-ai-api.onrender.com

Note: Free hosting services like Render may "sleep" after a period of inactivity. The first request might take 15-30 seconds to process as the server wakes up. Subsequent requests will be fast.

## 🚀 Features
Permanent Storage: Uses MongoDB to store all offer details and lead data.

Flexible AI Integration: Easily switch between Google Gemini, OpenAI, and Groq for the AI scoring layer.

Hybrid Scoring Model: Combines a deterministic rule layer with nuanced AI reasoning for accurate lead qualification.

Bulk CSV Upload: Easily upload and process entire lists of leads.

Resilient API Calls: Includes automatic retry logic to handle temporary AI service outages.

JSON & CSV Output: Retrieve scored results in the format you need.

Unit Tested: The core rule-based logic is verified with Jest unit tests.

## 🔧 Setup & Installation (for Local Development)
Follow these steps to run the server on your own machine.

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
Create a .env file in the root of the project and add your credentials.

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
The server will start on http://localhost:3000.

### Deploying to Render
When deploying to a service like Render, you do not use a .env file. Instead, you must set your environment variables (like MONGODB_URI and your chosen AI_API_KEY) in the "Environment" section of your service's dashboard.

## ⚙️ API Usage Examples (with Live URL)
This is the standard workflow for using the live, hosted API.

### 1. Set the Offer Details
Endpoint: POST /api/offer

cURL Command:

Bash

curl -X POST https://lead-scorer-ai-api.onrender.com/api/offer \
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

curl -X POST https://lead-scorer-ai-api.onrender.com/api/leads/upload \
-F "leadsFile=@/path/to/your/leads.csv"
### 3. Run Scoring
Endpoint: POST /api/score

cURL Command:

Bash

curl -X POST https://lead-scorer-ai-api.onrender.com/api/score
### 4. Get Results (JSON)
Endpoint: GET /api/results

cURL Command:

Bash

curl https://lead-scorer-ai-api.onrender.com/api/results
### 5. Export Results (CSV)
Endpoint: GET /api/results/export

cURL Command:

Bash

curl https://lead-scorer-ai-api.onrender.com/api/results/export -o scored_leads.csv
## ⚠️ Troubleshooting
Here are some common messages and errors you might see and what they mean.

### Error: "No new leads to score."
Meaning: This is expected behavior. It means you have already successfully scored all the leads in the database.

Solution: To score more leads, first upload a new CSV file using POST /api/leads/upload.

### Error: "reasoning": "AI scoring failed..."
Meaning: The application could not get a successful response from the AI provider.

Solution: Check your server console (or the logs on Render) for a more detailed error. The cause is usually an invalid API key or a billing issue with your AI provider account.

## 🧠 Scoring Logic Explained
The final score (0-100) is a sum of points from two layers.

### Rule Layer (Max 50 points)
Role Relevance (+20 pts): For decision-makers (e.g., "VP", "Head").

Industry Match (+20 pts): For an exact match to ideal_use_cases.

Data Completeness (+10 pts): If all fields in the CSV row are present.

### AI Layer (Max 50 points)
Point Mapping: High intent = 50 pts, Medium = 30 pts, Low = 10 pts.

## 🔄 Switching AI Providers
To switch between AI models, you only need to change the code in one file: services/aiService.js.

Update your Environment Variables (either in .env locally or on the Render dashboard) with the correct API key.

Replace the content of services/aijs with the code for your chosen provider (Google Gemini, OpenAI, or Groq).

Redeploy your application.

## 🧪 Running Tests
To run the Jest unit tests for the rule-based scoring engine locally, use:

Bash

npm test