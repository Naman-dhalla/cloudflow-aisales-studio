# CloudFlow AI Sales Studio 🚀

### An AI-Powered Autonomous Sales Agent & Intelligent CRM Platform

CloudFlow AI Sales Studio is an AI-powered sales automation platform designed to transform how businesses interact with potential customers, qualify sales leads, and manage customer conversations.

Powered by **Groq AI**, the platform provides an intelligent conversational sales assistant that understands customer requirements, gathers prospect information, evaluates lead quality, and helps organize sales opportunities through a modern CRM-inspired dashboard.

The application also supports voice-based interaction, allowing users to communicate naturally through speech and listen to AI-generated responses.

---

## ✨ Key Features

### 🤖 1. AI-Powered Sales Assistant
- Intelligent conversational AI powered by GroqCloud.
- Natural, context-aware customer conversations.
- Remembers conversation context during an active session.
- Responds to customer questions about products and services.
- Helps identify customer requirements and purchase intent.

### 🎯 2. Intelligent Lead Qualification
- Automatically gathers customer details during conversations.
- Captures customer name, company, email and business requirements.
- Collects budget and purchase timeline information.
- Assigns lead qualification scores.
- Helps prioritize high-potential prospects.

### 🎙️ 3. Voice-to-Text (Speech Recognition)
- Speak directly to the AI sales assistant.
- Converts spoken language into text.
- Supports hands-free customer interaction where browser support is available.
- Uses the browser's Web Speech API.

### 🔊 4. Text-to-Speech (AI Voice Responses)
- Reads AI-generated responses aloud.
- Provides an interactive voice-based customer experience.
- Uses browser SpeechSynthesis technology.
- Allows users to listen instead of reading every response.

### 📊 5. Sales Analytics Dashboard
- Centralized sales performance overview.
- Total leads and qualified leads.
- Lead qualification scores.
- Sales pipeline insights.
- Visual representation of lead performance.

### 👥 6. Lead Management
- Organized prospect information.
- Lead qualification status.
- Customer requirement tracking.
- Sales opportunity monitoring.
- Centralized lead management interface.

### 📈 7. Sales Pipeline
- Monitor customer progress through different sales stages.
- Organize new and qualified prospects.
- Track discovery and demonstration requests.
- Manage sales opportunities from one dashboard.

### 🎨 8. Modern User Interface
- Contemporary CRM-inspired dashboard.
- Clean and responsive interface.
- Interactive AI chat experience.
- Dedicated sections for sales insights and lead management.

### 🔐 9. Secure API Integration
- Server-side Groq API integration.
- API credentials managed through environment variables.
- No requirement to expose API keys in frontend code.

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js |
| UI Library | React.js |
| Programming Language | TypeScript |
| AI Integration | GroqCloud API |
| AI Model | GPT-OSS-120B |
| Speech Recognition | Web Speech API |
| Text-to-Speech | SpeechSynthesis API |
| Styling | CSS / Responsive UI |
| Package Manager | npm |
| Version Control | Git and GitHub |
| Deployment | Vercel |

---

## 🏗️ System Architecture

CloudFlow follows a client-server architecture that separates the user interface, AI processing and application configuration.

### Application Workflow

1. The user interacts with the AI sales assistant using text or voice.
2. Voice input is converted into text through browser speech recognition.
3. The frontend sends the conversation to the server-side API.
4. The server securely communicates with the GroqCloud API.
5. Groq processes the conversation and generates an AI response.
6. The response is displayed in the chat interface.
7. Browser text-to-speech functionality can read the generated response aloud.
8. Relevant prospect information is organized in the lead management dashboard.

### Architecture Components

- **Frontend Layer:** Handles the dashboard, customer conversations and voice controls.
- **Application Layer:** Processes requests and manages AI interactions.
- **AI Layer:** Uses GroqCloud language models to generate contextual responses.
- **Voice Layer:** Handles browser-based speech recognition and speech synthesis.
- **Data Layer:** Maintains lead and application data using browser-side storage.

---

## 📁 Project Structure

```text
cloudflow-ai-sales-studio/
│
├── cloudflow-sales-agent/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   ├── .env.local.example
│   ├── .gitignore
│   └── README.md
│
└── README.md
```

*The application folder contains the Next.js source code and configuration files.*

---

## ⚙️ Installation and Setup

Follow these steps to run CloudFlow AI Sales Studio locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- Visual Studio Code
- A GroqCloud API key

### Step 1: Clone the Repository

```bash
git clone https://github.com/Naman-dhalla/cloudflow-aisales-studio.git
```

### Step 2: Navigate to the Application Folder

```bash
cd cloudflow-aisales-studio/cloudflow-sales-agent
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a file named `.env.local` in the application folder.

Add the following configuration:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

SALES_COMPANY_NAME=CloudFlow
SALES_PRODUCT_NAME=CloudFlow CRM

SALES_PRODUCT_DESCRIPTION=CloudFlow CRM helps teams organize prospects, track sales opportunities, and manage customer conversations. Do not promise unlisted integrations, features, or prices.
```

Replace `your_groq_api_key` with your actual Groq API key.

**Get your API key:** https://console.groq.com/keys

Never upload `.env.local` or share your API key publicly.

### Step 5: Start the Development Server

```bash
npm run dev
```

### Step 6: Open the Application

Visit:

```text
http://localhost:3000
```

Your CloudFlow AI Sales Studio application should now be running locally.

---

## 🌐 Deployment on Vercel

CloudFlow AI Sales Studio is designed for deployment on Vercel.

### Deployment Steps

1. Push the project to GitHub.
2. Sign in to Vercel.
3. Import the `cloudflow-aisales-studio` repository.
4. Set the Root Directory to `cloudflow-sales-agent`.
5. Select Next.js as the framework.
6. Configure the required environment variables.
7. Click Deploy.

### Required Vercel Environment Variables

| Variable | Value |
|---|---|
| GROQ_API_KEY | Your Groq API key |
| GROQ_MODEL | openai/gpt-oss-120b |
| SALES_COMPANY_NAME | CloudFlow |
| SALES_PRODUCT_NAME | CloudFlow CRM |
| SALES_PRODUCT_DESCRIPTION | Your product description |

Add these variables through:

**Vercel → Project Settings → Environment Variables**

Redeploy after adding or changing environment variables.

---

## 🔑 AI API Information

This project uses GroqCloud for AI-powered conversational functionality.

**Provider:** GroqCloud  
**Model:** GPT-OSS-120B  
**API Documentation:** https://console.groq.com/docs

The application uses server-side API requests to communicate with the AI model.

Groq provides a free usage tier subject to its current rate limits and usage policies.

---

## 🎤 Voice Technology

CloudFlow integrates browser-based speech technologies.

**Speech-to-Text:**
- Web Speech API
- Browser speech recognition
- Converts microphone input into text

**Text-to-Speech:**
- SpeechSynthesis API
- Reads AI-generated responses aloud
- Uses available browser and operating-system voices

Microphone access and speech recognition depend on browser support and permissions. HTTPS or localhost is required for secure microphone access in supported browsers.

---

## 🔮 Future Enhancements

Potential improvements for future versions include:

- Integration with a cloud database such as PostgreSQL or Supabase.
- Persistent multi-user CRM functionality.
- Automated email and WhatsApp follow-ups.
- Advanced AI lead-scoring models.
- Calendar-based sales demonstration scheduling.
- Real-time voice conversations.
- CRM integrations with external business platforms.
- Advanced sales forecasting.
- Multi-agent AI workflows.
- Role-based authentication and access control.

---

## 🔒 Security and Data Management

- API keys should be stored in environment variables.
- Never commit `.env.local` to GitHub.
- Keep server-side AI credentials out of frontend code.
- Browser-local lead storage is intended for the current demonstration version.
- Production deployments requiring shared customer records should use a secure cloud database and appropriate access controls.

---

## 👨‍💻 Project Information

**Project Name:** CloudFlow AI Sales Studio

**Project Category:** Artificial Intelligence | Generative AI | Sales Automation | Full-Stack Web Development

**Developer:** Naman Dhalla

**GitHub:** https://github.com/Naman-dhalla

**Repository:** https://github.com/Naman-dhalla/cloudflow-aisales-studio

**Deployment Platform:** Vercel

---

## 🎯 Project Objective

The objective of CloudFlow AI Sales Studio is to demonstrate how Generative AI, conversational agents, voice technologies and modern web development can be combined to build an intelligent sales automation platform.

The project explores the practical application of Large Language Models, API integration, speech recognition, speech synthesis, lead qualification and CRM workflows.

**CloudFlow AI Sales Studio — Making sales conversations smarter with AI.** 🚀

---

## 📜 License

This project is intended for educational, demonstration and portfolio purposes. A formal open-source license can be added when the repository owner selects one.
