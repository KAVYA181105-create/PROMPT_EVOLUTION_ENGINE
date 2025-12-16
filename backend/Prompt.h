#ifndef PROMPT_H
#define PROMPT_H

#include <string>
#include <vector>

class Prompt {
private:
    std::string text;
    std::vector<std::string> tags;
    double rating;
    int id;

public:
    // Constructors
    Prompt();
    Prompt(const std::string& promptText, const std::vector<std::string>& promptTags = {});
    
    // Getters
    std::string getText() const;
    std::vector<std::string> getTags() const;
    double getRating() const;
    int getId() const;
    
    // Setters
    void setText(const std::string& newText);
    void setTags(const std::vector<std::string>& newTags);
    void setRating(double newRating);
    void setId(int newId);
    
    // Utility methods
    void addTag(const std::string& tag);
    std::string toString() const;
    
    // Overloaded operators for sorting
    bool operator<(const Prompt& other) const;
    bool operator>(const Prompt& other) const;
    bool operator==(const Prompt& other) const;
};

#endif // PROMPT_H
