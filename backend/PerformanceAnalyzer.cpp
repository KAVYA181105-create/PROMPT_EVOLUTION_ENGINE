#include "PerformanceAnalyzer.h"
#include <algorithm>
#include <sstream>
#include <iostream>
#include <cctype>

// Constructor
PerformanceAnalyzer::PerformanceAnalyzer() {}

// Core methods
void PerformanceAnalyzer::addPrompt(const Prompt& prompt) {
    prompts.push_back(prompt);
}

void PerformanceAnalyzer::analyze() {
    for (auto& prompt : prompts) {
        // Calculate rating for the prompt
        double rating = calculateRating(prompt.getText());
        prompt.setRating(rating);
        
        // Suggest tags for the prompt
        std::vector<std::string> suggestedTags = suggestTags(prompt.getText());
        for (const auto& tag : suggestedTags) {
            prompt.addTag(tag);
        }
        
        // Update frequency maps
        updateKeywordFrequency(prompt.getText());
        updateTagFrequency(prompt.getTags());
    }
    
    // Sort prompts by rating (highest first)
    std::sort(prompts.begin(), prompts.end(), std::greater<Prompt>());
}

Prompt PerformanceAnalyzer::getTopPrompt() const {
    if (prompts.empty()) {
        return Prompt();
    }
    return prompts[0];
}

void PerformanceAnalyzer::printSummary() const {
    std::cout << "\n=== PERFORMANCE ANALYSIS SUMMARY ===\n";
    std::cout << "Total Prompts: " << prompts.size() << "\n\n";
    
    // Print top 5 prompts
    std::cout << "TOP 5 PROMPTS:\n";
    int count = std::min(5, (int)prompts.size());
    for (int i = 0; i < count; ++i) {
        std::cout << (i + 1) << ". Rating: " << prompts[i].getRating() 
                  << " | Text: " << prompts[i].getText().substr(0, 50) << "...\n";
    }
    
    // Print keyword frequency
    std::cout << "\nKEYWORD FREQUENCY:\n";
    std::vector<std::pair<std::string, int>> sortedKeywords;
    for (const auto& pair : keywordFrequency) {
        sortedKeywords.push_back(pair);
    }
    std::sort(sortedKeywords.begin(), sortedKeywords.end(), 
              [](const auto& a, const auto& b) { return a.second > b.second; });
    
    for (size_t i = 0; i < std::min(size_t(10), sortedKeywords.size()); ++i) {
        std::cout << sortedKeywords[i].first << ": " << sortedKeywords[i].second << "\n";
    }
    
    // Print tag frequency
    std::cout << "\nTAG FREQUENCY:\n";
    std::vector<std::pair<std::string, int>> sortedTags;
    for (const auto& pair : tagFrequency) {
        sortedTags.push_back(pair);
    }
    std::sort(sortedTags.begin(), sortedTags.end(), 
              [](const auto& a, const auto& b) { return a.second > b.second; });
    
    for (size_t i = 0; i < std::min(size_t(10), sortedTags.size()); ++i) {
        std::cout << sortedTags[i].first << ": " << sortedTags[i].second << "\n";
    }
}

// Getters
std::vector<Prompt> PerformanceAnalyzer::getAllPrompts() const {
    return prompts;
}

std::map<std::string, int> PerformanceAnalyzer::getKeywordFrequency() const {
    return keywordFrequency;
}

std::map<std::string, int> PerformanceAnalyzer::getTagFrequency() const {
    return tagFrequency;
}

// Utility methods
void PerformanceAnalyzer::clear() {
    prompts.clear();
    keywordFrequency.clear();
    tagFrequency.clear();
}

int PerformanceAnalyzer::getPromptCount() const {
    return prompts.size();
}

std::vector<Prompt> PerformanceAnalyzer::getTopPrompts(int count) const {
    std::vector<Prompt> result;
    int limit = std::min(count, (int)prompts.size());
    for (int i = 0; i < limit; ++i) {
        result.push_back(prompts[i]);
    }
    return result;
}

// Helper methods for analysis
double PerformanceAnalyzer::calculateRating(const std::string& promptText) {
    double rating = 5.0; // Base rating
    
    // Keywords that indicate good prompts
    std::vector<std::string> positiveKeywords = {
        "please", "could you", "explain", "analyze", "compare", "summarize",
        "detailed", "comprehensive", "step by step", "examples", "specific",
        "context", "background", "objective", "goal", "purpose"
    };
    
    // Keywords that might indicate poor prompts
    std::vector<std::string> negativeKeywords = {
        "urgent", "asap", "quick", "simple", "basic", "just", "only"
    };
    
    std::string lowerText = promptText;
    std::transform(lowerText.begin(), lowerText.end(), lowerText.begin(), ::tolower);
    
    // Check for positive keywords
    for (const auto& keyword : positiveKeywords) {
        if (lowerText.find(keyword) != std::string::npos) {
            rating += 0.5;
        }
    }
    
    // Check for negative keywords
    for (const auto& keyword : negativeKeywords) {
        if (lowerText.find(keyword) != std::string::npos) {
            rating -= 0.3;
        }
    }
    
    // Length bonus (longer prompts often perform better)
    if (promptText.length() > 100) rating += 0.5;
    if (promptText.length() > 200) rating += 0.5;
    
    // Question mark bonus (questions often perform better)
    if (promptText.find('?') != std::string::npos) rating += 0.3;
    
    // Ensure rating is between 1.0 and 10.0
    return std::max(1.0, std::min(10.0, rating));
}

std::vector<std::string> PerformanceAnalyzer::suggestTags(const std::string& promptText) {
    std::vector<std::string> suggestedTags;
    std::string lowerText = promptText;
    std::transform(lowerText.begin(), lowerText.end(), lowerText.begin(), ::tolower);
    
    // AI/ML related tags
    if (lowerText.find("ai") != std::string::npos || lowerText.find("artificial intelligence") != std::string::npos) {
        suggestedTags.push_back("ai");
    }
    if (lowerText.find("machine learning") != std::string::npos || lowerText.find("ml") != std::string::npos) {
        suggestedTags.push_back("ml");
    }
    if (lowerText.find("neural") != std::string::npos || lowerText.find("deep learning") != std::string::npos) {
        suggestedTags.push_back("neural-network");
    }
    
    // Task type tags
    if (lowerText.find("analyze") != std::string::npos || lowerText.find("analysis") != std::string::npos) {
        suggestedTags.push_back("analysis");
    }
    if (lowerText.find("explain") != std::string::npos || lowerText.find("explanation") != std::string::npos) {
        suggestedTags.push_back("explanation");
    }
    if (lowerText.find("compare") != std::string::npos || lowerText.find("comparison") != std::string::npos) {
        suggestedTags.push_back("comparison");
    }
    if (lowerText.find("summarize") != std::string::npos || lowerText.find("summary") != std::string::npos) {
        suggestedTags.push_back("summary");
    }
    if (lowerText.find("generate") != std::string::npos || lowerText.find("create") != std::string::npos) {
        suggestedTags.push_back("generation");
    }
    
    // Domain tags
    if (lowerText.find("code") != std::string::npos || lowerText.find("programming") != std::string::npos) {
        suggestedTags.push_back("programming");
    }
    if (lowerText.find("data") != std::string::npos || lowerText.find("dataset") != std::string::npos) {
        suggestedTags.push_back("data");
    }
    if (lowerText.find("image") != std::string::npos || lowerText.find("picture") != std::string::npos) {
        suggestedTags.push_back("image");
    }
    if (lowerText.find("text") != std::string::npos || lowerText.find("language") != std::string::npos) {
        suggestedTags.push_back("nlp");
    }
    
    return suggestedTags;
}

std::vector<std::string> PerformanceAnalyzer::extractKeywords(const std::string& text) {
    std::vector<std::string> keywords;
    std::istringstream iss(text);
    std::string word;
    
    while (iss >> word) {
        // Remove punctuation and convert to lowercase
        word.erase(std::remove_if(word.begin(), word.end(), ::ispunct), word.end());
        std::transform(word.begin(), word.end(), word.begin(), ::tolower);
        
        // Filter out common words and short words
        if (word.length() > 3 && 
            word != "the" && word != "and" && word != "for" && word != "are" && 
            word != "but" && word != "not" && word != "you" && word != "all" &&
            word != "can" && word != "had" && word != "her" && word != "was" &&
            word != "one" && word != "our" && word != "out" && word != "day" &&
            word != "get" && word != "has" && word != "him" && word != "his" &&
            word != "how" && word != "its" && word != "may" && word != "new" &&
            word != "now" && word != "old" && word != "see" && word != "two" &&
            word != "who" && word != "boy" && word != "did" && word != "man" &&
            word != "way" && word != "use" && word != "she" && word != "her" &&
            word != "him" && word != "his" && word != "its" && word != "our" &&
            word != "out" && word != "day" && word != "get" && word != "has") {
            keywords.push_back(word);
        }
    }
    
    return keywords;
}

void PerformanceAnalyzer::updateKeywordFrequency(const std::string& text) {
    std::vector<std::string> keywords = extractKeywords(text);
    for (const auto& keyword : keywords) {
        keywordFrequency[keyword]++;
    }
}

void PerformanceAnalyzer::updateTagFrequency(const std::vector<std::string>& tags) {
    for (const auto& tag : tags) {
        tagFrequency[tag]++;
    }
}
