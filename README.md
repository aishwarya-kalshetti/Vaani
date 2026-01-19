# 🎙️ Vaani - AI Voice Agent

<div align="center">

![Vaani Logo](https://img.shields.io/badge/Vaani-AI%20Voice%20Studio-0ea5e9?style=for-the-badge&logo=google&logoColor=white)

**Universal Indian Multilingual Voice Conversational AI Agent**

*Lead conversations, collect structured data, and generate instant intelligent reports*

[![React](https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Gemini](https://img.shields.io/badge/Gemini-Live%20API-4285f4?style=flat-square&logo=google)](https://ai.google.dev/)

</div>

---

## 📖 Overview

**Vaani** (meaning "voice" in Sanskrit) is a cutting-edge, real-time voice AI agent platform powered by **Google Gemini 2.5 Flash Native Audio**. It enables seamless, natural conversations in multiple Indian languages, making it perfect for:

- 🏢 **HR Surveys & Employee Check-ins**
- 🎓 **Teacher-Parent Interactions**
- 📊 **Field Data Collection**
- 🏥 **Health Surveys**
- 💼 **Customer Service Automation**

---

## 🎬 Demo Video

<div align="center">

[![Watch Demo Video](https://img.shields.io/badge/▶️_Watch_Demo-Google_Drive-4285f4?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/1JMMOioTnUGeVnEVHKy_aen9U-U04ULEN/view?usp=sharing)

**[📺 Click here to watch the full demo video](https://drive.google.com/file/d/1JMMOioTnUGeVnEVHKy_aen9U-U04ULEN/view?usp=sharing)**

*See Vaani in action - Real-time multilingual voice conversations powered by Gemini AI*

</div>

---

## ✨ Key Features

### 🎤 Real-Time Voice Conversations
- **Native Audio Processing** using Gemini 2.5 Flash Live API
- Bi-directional real-time audio streaming
- Automatic voice transcription (input & output)
- Low-latency responses with natural voice synthesis

### 🌐 Multilingual Support
- Hindi, English, and regional Indian languages
- Language-aware context switching
- Code-mixing support (Hinglish, etc.)

### 🤖 Customizable AI Agents
- **Agent Studio** - Create custom voice personas
- Define objectives, questions, and knowledge bases
- Set tone, context, and conversation flow
- Custom analysis requirements for reports

### 📊 Intelligent Session Analytics
- **Sentiment Analysis** - Positive, Negative, Neutral, Mixed
- **Performance Scores** - Fluency, Clarity, Engagement, Vocabulary
- **Custom Insights** - Based on user-defined requirements
- Session transcripts with timestamps

### 💾 Hybrid Data Storage
- Local storage for offline resilience
- Optional backend sync for enterprise use
- Session history and agent persistence

### 🎨 Modern UI/UX
- Sleek dark theme with glass morphism
- Real-time audio visualizer
- Responsive design for all devices
- Smooth animations and transitions

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      VAANI ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌──────────────┐     ┌──────────────┐     ┌────────────┐  │
│   │   React UI   │────▶│  Gemini Live │────▶│ Analysis   │  │
│   │  Dashboard   │◀────│   Service    │◀────│  Engine    │  │
│   └──────────────┘     └──────────────┘     └────────────┘  │
│          │                    │                    │         │
│          ▼                    ▼                    ▼         │
│   ┌──────────────┐     ┌──────────────┐     ┌────────────┐  │
│   │    Agent     │     │    Audio     │     │  Storage   │  │
│   │   Studio     │     │  Processor   │     │  Service   │  │
│   └──────────────┘     └──────────────┘     └────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
Vaani-AI-Agent-main/
├── 📄 index.html          # Entry HTML with Tailwind config
├── 📄 index.tsx           # React app entry point
├── 📄 App.tsx             # Main application component
├── 📄 types.ts            # TypeScript type definitions
├── 📄 vite.config.ts      # Vite configuration
├── 📄 tsconfig.json       # TypeScript configuration
├── 📄 package.json        # Dependencies and scripts
├── 📄 metadata.json       # App metadata and permissions
├── 📄 server.js           # Optional Express backend
│
├── 📂 components/
│   ├── Dashboard.tsx      # Main dashboard with agent cards
│   ├── Session.tsx        # Live voice session interface
│   ├── ReportView.tsx     # Session analysis report
│   ├── AdminPanel.tsx     # Agent Studio (CRUD)
│   └── Visualizer.tsx     # Audio waveform visualizer
│
├── 📂 services/
│   ├── geminiLive.ts      # Gemini Live API integration
│   ├── analysis.ts        # AI-powered session analysis
│   └── storage.ts         # Hybrid storage service
│
└── 📂 utils/
    └── audio.ts           # Audio processing utilities
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ 
- **npm** or **yarn**
- **Google AI API Key** (Gemini)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/Vaani-AI-Agent.git
   cd Vaani-AI-Agent-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   API_KEY=your_google_gemini_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   
   Navigate to `http://localhost:5173`

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `API_KEY` | Google Gemini API Key | ✅ Yes |

### Vite Configuration

The project uses Vite with React plugin. Key configurations:
- Hot Module Replacement (HMR)
- TypeScript support
- Environment variable injection

---

## 🎯 Usage Guide

### 1. Dashboard
- View all available AI agent personas
- Access session history with sentiment indicators
- Quick access to Agent Studio

### 2. Starting a Session
- Click on any agent card to begin
- Grant microphone permissions when prompted
- Speak naturally - the AI leads the conversation
- End session to view detailed analysis

### 3. Agent Studio
- Create custom agents with specific personas
- Define conversation objectives and structure
- Add knowledge base context
- Set custom analysis requirements

### 4. Session Reports
- View full transcripts with timestamps
- Check sentiment and performance scores
- Read AI-generated insights and feedback
- Access custom analysis based on requirements

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI Framework |
| **TypeScript 5.8** | Type Safety |
| **Vite 6** | Build Tool & Dev Server |
| **Tailwind CSS** | Styling |
| **Google Gemini 2.5 Flash** | Live Voice AI |
| **Web Audio API** | Audio Processing |
| **LocalStorage** | Client-side Persistence |

---

## 🌟 Pre-built Agent Templates

| Agent | Language | Use Case |
|-------|----------|----------|
| **HR Supervisor** | Multilingual | Monthly employee surveys, performance check-ins |
| **Operational Lead** | English | Team blockers, morale assessment, wins celebration |
| **Teacher** | Hindi | Parent-teacher meetings, student progress |

---

## 📊 Session Analysis Metrics

- **Summary** - Concise overview of the conversation
- **Sentiment** - Overall emotional tone detection
- **Tone Analysis** - User's emotional adjectives
- **Speaking Style** - Fluency and delivery assessment
- **Scores** (1-10 scale):
  - Fluency
  - Clarity
  - Engagement
  - Vocabulary
- **Feedback** - Actionable improvement suggestions
- **Custom Insights** - Based on agent-specific requirements

---

## 🔒 Privacy & Security

- 🔐 API keys stored in environment variables
- 💾 Local-first architecture for data privacy
- 🚫 No persistent server storage by default
- 🎤 Microphone access only during active sessions

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Google Gemini](https://ai.google.dev/) - For the powerful Live Audio API
- [React](https://react.dev/) - For the robust UI framework
- [Vite](https://vitejs.dev/) - For the lightning-fast build tool
- [Tailwind CSS](https://tailwindcss.com/) - For the utility-first styling

---

<div align="center">

**Built with ❤️ for India's Multilingual Future**

*Vaani - Giving Every Voice a Platform*

</div>
