#ifndef PERFORMANCE_ANALYZER_H
#define PERFORMANCE_ANALYZER_H

#include "Prompt.h"
#include "Tag.h"
#include <vector>
#include <map>
#include <string>

class PerformanceAnalyzer {
private:
    std::vector<Prompt> prompts;
    std::map<std::string, int> keywordFrequency;
    std::map<std::string, int> tagFrequency;
    
    // Helper methods for analysis
    double calculateRating(const std::string& promptText);
    std::vector<std::string> suggestTags(const std::string& promptText);
    std::vector<std::string> extractKeywords(const std::string& text);
    void updateKeywordFrequency(const std::string& text);
    void updateTagFrequency(const std::vector<std::string>& tags);

public:
    // Constructor
    PerformanceAnalyzer();
    
    // Core methods
    void addPrompt(const Prompt& prompt);
    void analyze();
    Prompt getTopPrompt() const;
    void printSummary() const;
    
    // Getters
    std::vector<Prompt> getAllPrompts() const;
    std::map<std::string, int> getKeywordFrequency() const;
    std::map<std::string, int> getTagFrequency() const;
    
    // Utility methods
    void clear();
    int getPromptCount() const;
    std::vector<Prompt> getTopPrompts(int count = 5) const;
};

#endif // PERFORMANCE_ANALYZER_H
