#ifndef TAG_H
#define TAG_H

#include <string>

class Tag {
private:
    std::string name;
    int frequency;

public:
    // Constructors
    Tag();
    Tag(const std::string& tagName, int freq = 1);
    
    // Getters
    std::string getName() const;
    int getFrequency() const;
    
    // Setters
    void setName(const std::string& newName);
    void setFrequency(int newFreq);
    
    // Utility methods
    void incrementFrequency();
    std::string toString() const;
    
    // Overloaded operators for sorting
    bool operator<(const Tag& other) const;
    bool operator>(const Tag& other) const;
    bool operator==(const Tag& other) const;
};

#endif // TAG_H
