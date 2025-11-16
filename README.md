# Story Flowchart

Transform your stories with AI-powered flowchart editing.

## Overview

Story Flowchart is a web application that lets you visualize and manipulate narrative structure through an interactive flowchart. Paste in your story, generate a detailed flowchart showing characters, relationships, plot points, and more - then edit the flowchart by reconnecting nodes, and have AI rewrite your story to match your changes.

## Features

- **Story Analysis**: Paste stories of any length (RAG-enabled for long stories)
- **AI-Powered Flowchart Generation**: Automatically extracts:
  - Characters
  - Key story moments/plot points
  - Character relationships (love, hate, friendship, rivalry)
  - Backstories
  - Conflicts
  - Themes
- **Interactive Flowchart Editor**:
  - Clean, grey, collapsible nodes
  - Drag-and-drop editing
  - Reconnect relationships between characters
  - Add new connections
- **Intelligent AI Updates**: Cascading changes (e.g., if A's love interest changes from B to C, the system updates B's status)
- **Story Rewriting**: AI rewrites your story based on flowchart changes, maintaining:
  - Original writing style and tone
  - Narrative coherence
  - Character consistency
- **Dual-Agent Architecture**:
  - Mind Map Agent: Generates and updates flowcharts
  - Writer Agent: Rewrites stories
  - Both agents can run concurrently
- **Responsive UI**:
  - Tab view for smaller screens
  - Split view (side-by-side) for larger screens
  - Automatic switching based on screen size

## Supported AI Providers

Configure different AI providers for each agent:

- **Anthropic** (Claude)
- **OpenAI** (GPT-4)
- **OpenRouter**
- **Google AI Studio** (Gemini)
- **Vertex AI**
- **DeepSeek**
- **Zhipu AI** (智谱)
- **Qwen** (通义千问)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- API key from at least one supported AI provider

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd story-from-mind-map
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to the URL shown (typically `http://localhost:5173`)

### Configuration

1. Navigate to the **Settings** tab
2. Configure your AI providers:
   - **Writer Agent**: For rewriting stories
   - **Mind Map Agent**: For generating/updating flowcharts
3. Enter your API keys
4. Optionally customize the model names

### Usage

1. **Paste Your Story**:
   - Go to the Story tab
   - Paste or type your story in the text area
   - Stories of any length are supported

2. **Generate Flowchart**:
   - Click "Generate Flowchart"
   - The AI analyzes your story and creates a visual flowchart
   - Switch to the Flowchart tab to view it

3. **Edit the Flowchart**:
   - Drag nodes to rearrange
   - Connect nodes by dragging from one connection point to another
   - The AI automatically updates the flowchart to reflect cascading changes

4. **Rewrite the Story**:
   - After making flowchart changes, click "Rewrite Story"
   - The AI rewrites your story to match the new flowchart
   - Your rewritten story appears in the Story tab

5. **Iterate**:
   - Continue editing the flowchart and rewriting
   - Refine your narrative structure visually

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand (with persistence)
- **Flowchart**: React Flow
- **Styling**: Tailwind CSS
- **AI Integration**: Custom service layer supporting multiple providers
- **RAG**: Client-side chunking and simple embeddings for long stories

## Project Structure

```
src/
├── agents/           # AI agents (Mind Map, Writer)
├── components/       # React components
│   ├── nodes/       # Custom React Flow nodes
│   ├── FlowchartView.tsx
│   ├── Settings.tsx
│   └── StoryEditor.tsx
├── services/        # Services (AI, RAG)
├── stores/          # Zustand store
├── types/           # TypeScript types
└── App.tsx         # Main app component
```

## Development

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## How It Works

### Mind Map Agent

The Mind Map Agent analyzes your story to extract narrative elements:

1. **Initial Generation**:
   - For short stories: processes the entire text at once
   - For long stories: chunks the text using RAG, processes in batches, then merges

2. **Updates**:
   - When you modify the flowchart, the agent identifies cascading changes
   - Maintains logical consistency across the story structure

### Writer Agent

The Writer Agent rewrites your story based on the flowchart:

1. **Style Analysis**: Extracts and mimics your original writing style
2. **Outline Creation**: Converts flowchart to narrative outline
3. **Section Rewriting**: Rewrites story in sections for long texts
4. **Merging**: Combines sections with smooth transitions

### RAG System

For long stories:
- Chunks text into manageable pieces (with overlap)
- Creates simple embeddings for semantic search
- Retrieves relevant chunks for context

## API Key Security

API keys are stored in browser localStorage. For production use, consider:
- Using environment variables
- Implementing a backend proxy
- Using secure key management services

## Browser Compatibility

Tested on:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Known Limitations

- Client-side AI calls require CORS-compatible providers
- Large stories may take longer to process
- Embedding quality is basic (consider upgrading to real embedding models)

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.

## Acknowledgments

- Built with [React Flow](https://reactflow.dev/)
- Powered by [Anthropic Claude](https://www.anthropic.com/), [OpenAI](https://openai.com/), and other AI providers
- UI components styled with [Tailwind CSS](https://tailwindcss.com/)
