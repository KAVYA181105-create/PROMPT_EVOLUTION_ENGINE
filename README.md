# 🚀 Prompt Evolution Engine

An AI-powered web application that takes your prompts and evolves them into better versions using advanced AI models. This project demonstrates full-stack development with AI integration, perfect for college projects and technical demonstrations.

## ✨ Features

- **🧬 AI-Powered Evolution**: Uses OpenAI GPT-3.5-turbo and Google Gemini to evolve prompts
- **🎯 Intelligent Rating**: AI rates your original prompt and provides detailed feedback
- **🔄 Multiple Strategies**: Generates 3-7 evolved versions using different approaches (Analytical, Creative, Technical, Educational, Problem-Solving, Comparative, Interactive)
- **📊 Smart Comparison**: Side-by-side comparison of original vs evolved prompts with ratings
- **✨ Interactive Selection**: Choose your preferred evolved version with visual feedback
- **💾 Save & Manage**: Save your favorite evolved prompts for future use
- **🎨 Professional UI**: Beautiful, responsive interface with dark/light theme toggle
- **⚡ Real-time Processing**: Instant AI-powered prompt evolution with fallback systems
- **🔧 Robust Architecture**: Error handling and API fallbacks ensure reliability

## 🏗️ Architecture

### Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js with Express
- **AI Integration**: OpenAI GPT-4 + Google Gemini APIs
- **Data Storage**: JSON files for persistence
- **Real-time Processing**: Direct API integration for instant results

### Core Classes (C++)

#### `Prompt` Class
- Stores prompt text, tags, and rating
- Overloads comparison operators for sorting
- Unique ID generation and utility methods

#### `Tag` Class
- Manages tag names and frequency
- Supports frequency-based sorting
- String representation methods

#### `PerformanceAnalyzer` Class
- Central analysis engine
- Auto-rating algorithm based on keywords
- Tag suggestion system
- Keyword frequency analysis
- Top prompt identification

## 🚀 Quick Start

### Prerequisites
- **Node.js** (LTS version recommended)
- **MinGW-w64** (64-bit, posix, seh) for C++ compilation
- **g++ compiler** (version ≥ 8 for C++17 support)

### Installation

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd PromptEvolutionEngine
   npm install
   ```

2. **Compile C++ Backend**
   ```bash
   npm run compile-cpp
   ```
   Or manually:
   ```bash
   cd backend
   g++ -std=c++17 main.cpp PerformanceAnalyzer.cpp Prompt.cpp Tag.cpp -o main
   ```

3. **Start the Application**
   ```bash
   npm start
   ```

4. **Access the Application**
   Open your browser and navigate to: `http://localhost:3000`

## 📁 Project Structure

```
PromptEvolutionEngine/
├── backend/                 # C++ Backend
│   ├── data/               # JSON data files
│   │   ├── prompts.json   # Stored prompts
│   │   └── ratings.json   # Rating data
│   ├── main.cpp           # Main C++ executable
│   ├── PerformanceAnalyzer.h/cpp  # Analysis engine
│   ├── Prompt.h/cpp       # Prompt class
│   ├── Tag.h/cpp          # Tag class
│   └── json.hpp           # JSON library
├── frontend/              # Web Frontend
│   ├── index.html         # Main HTML page
│   ├── style.css          # Styling
│   └── app.js             # JavaScript logic
├── node_backend/          # Node.js Server
│   └── server.js          # Express server
└── package.json              # Dependencies
```

## 🔧 Usage

### Evolving Prompts
1. Enter your original prompt in the text area
2. Optionally add context/goal for better evolution
3. Choose number of evolved versions (3-7)
4. Click "🧬 Evolve My Prompt"

### Reviewing Results
1. See your original prompt's AI rating and feedback
2. Browse multiple evolved versions with ratings
3. Click on any evolved prompt to select it
4. Compare improvements and choose your favorite

### Saving & Managing
1. Select your preferred evolved prompt
2. Click "💾 Save Selected Prompt"
3. View all saved prompts in the history section
4. Use "🗑️ Reset All" to start fresh

## 🧠 How It Works

### AI-Powered Evolution Process
1. **Original Rating**: Google Gemini analyzes and rates your prompt (1-10)
2. **Evolution Generation**: OpenAI GPT-4 creates multiple improved versions
3. **Smart Variations**: Each version focuses on different improvement aspects
4. **Comparative Rating**: All evolved prompts are rated for comparison
5. **User Selection**: Choose your preferred version and save it

### Evolution Strategies
The AI considers multiple improvement approaches:
- **Clarity & Specificity**: Making instructions clearer and more detailed
- **Structure & Format**: Better organization and formatting
- **Context & Examples**: Adding relevant context and examples
- **Output Format**: Specifying expected response format
- **Edge Cases**: Considering constraints and edge cases

### AI Models Used
- **OpenAI GPT-4**: For generating evolved prompt variations
- **Google Gemini**: For rating and providing detailed feedback
- **Fallback System**: Ensures reliability even if APIs are unavailable

## 🛠️ Development

### C++ Compilation
```bash
# Compile with C++17 support
g++ -std=c++17 main.cpp PerformanceAnalyzer.cpp Prompt.cpp Tag.cpp -o main

# Run the executable
./main
```

### Node.js Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Compile C++ backend
npm run compile-cpp
```

### API Endpoints

- `POST /prompt` - Save a new prompt
- `GET /analyze` - Run C++ analysis
- `GET /prompts` - Get all prompts
- `GET /summary` - Get analysis summary

## 🎯 Future Enhancements

- **Chart.js Integration**: Visualize keyword and tag trends
- **Prompt Evolution**: Automated mutation and optimization
- **History Tracking**: Evolution timeline and performance metrics
- **Export Features**: Save analysis results to files
- **Advanced Analytics**: Machine learning integration

## 📚 Educational Value

This project demonstrates:
- **Object-Oriented Programming** in C++
- **Full-Stack Development** with Node.js
- **API Design** and RESTful endpoints
- **Frontend Development** with modern web technologies
- **System Integration** between different technologies
- **Data Analysis** and algorithmic thinking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License - see the package.json file for details.

## 🎓 Academic Use

Perfect for:
- Computer Science projects
- Software Engineering demonstrations
- OOP and algorithm courses
- Full-stack development portfolios
- Technical interviews and placements

---

**Built with ❤️ for learning and demonstrating modern software development practices.**
