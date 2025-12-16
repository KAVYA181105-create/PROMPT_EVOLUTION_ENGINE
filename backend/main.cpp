#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include "json.hpp"
#include "PerformanceAnalyzer.h"

using json = nlohmann::json;

// Function to load prompts from JSON file
std::vector<Prompt> loadPromptsFromJSON(const std::string& filename) {
    std::vector<Prompt> prompts;
    
    std::ifstream file(filename);
    if (!file.is_open()) {
        std::cerr << "Warning: Could not open " << filename << ". Creating empty file." << std::endl;
        // Create empty JSON file
        json emptyJson = json::array();
        std::ofstream createFile(filename);
        createFile << emptyJson.dump(4);
        createFile.close();
        return prompts;
    }
    
    try {
        json jsonData;
        file >> jsonData;
        
        if (jsonData.is_array()) {
            for (const auto& item : jsonData) {
                std::string text = item.value("text", "");
                std::vector<std::string> tags;
                
                if (item.contains("tags") && item["tags"].is_array()) {
                    for (const auto& tag : item["tags"]) {
                        if (tag.is_string()) {
                            tags.push_back(tag.get<std::string>());
                        }
                    }
                }
                
                Prompt prompt(text, tags);
                prompts.push_back(prompt);
            }
        }
    } catch (const std::exception& e) {
        std::cerr << "Error parsing JSON: " << e.what() << std::endl;
    }
    
    file.close();
    return prompts;
}

// Function to save top prompt to JSON
void saveTopPromptToJSON(const Prompt& topPrompt, const std::string& filename) {
    json outputJson;
    outputJson["id"] = topPrompt.getId();
    outputJson["text"] = topPrompt.getText();
    outputJson["rating"] = topPrompt.getRating();
    outputJson["tags"] = topPrompt.getTags();
    
    std::ofstream file(filename);
    if (file.is_open()) {
        file << outputJson.dump(4);
        file.close();
    } else {
        std::cerr << "Error: Could not save top prompt to " << filename << std::endl;
    }
}

int main() {
    std::cout << "=== PROMPT EVOLUTION ENGINE ===" << std::endl;
    
    // Load prompts from JSON file
    std::vector<Prompt> loadedPrompts = loadPromptsFromJSON("data/prompts.json");
    
    if (loadedPrompts.empty()) {
        std::cout << "No prompts found in data/prompts.json" << std::endl;
        // Create empty JSON file for consistency
        json emptyJson = json::array();
        std::ofstream createFile("data/prompts.json");
        createFile << emptyJson.dump(4);
        createFile.close();
        return 0;
    }
    
    // Create performance analyzer and add prompts
    PerformanceAnalyzer analyzer;
    for (const auto& prompt : loadedPrompts) {
        analyzer.addPrompt(prompt);
    }
    
    std::cout << "Loaded " << analyzer.getPromptCount() << " prompts for analysis..." << std::endl;
    
    // Perform analysis
    analyzer.analyze();
    
    // Get and display top prompt
    Prompt topPrompt = analyzer.getTopPrompt();
    if (topPrompt.getText().empty()) {
        std::cout << "No prompts to analyze." << std::endl;
        return 0;
    }
    
    std::cout << "\n=== TOP PERFORMING PROMPT ===" << std::endl;
    std::cout << "Rating: " << topPrompt.getRating() << "/10" << std::endl;
    std::cout << "Text: " << topPrompt.getText() << std::endl;
    std::cout << "Tags: ";
    for (size_t i = 0; i < topPrompt.getTags().size(); ++i) {
        std::cout << topPrompt.getTags()[i];
        if (i < topPrompt.getTags().size() - 1) std::cout << ", ";
    }
    std::cout << std::endl;
    
    // Save top prompt to JSON for Node.js to read
    saveTopPromptToJSON(topPrompt, "data/top_prompt.json");
    
    // Print detailed summary
    analyzer.printSummary();
    
    std::cout << "\nAnalysis complete! Top prompt saved to data/top_prompt.json" << std::endl;
    
    return 0;
}
