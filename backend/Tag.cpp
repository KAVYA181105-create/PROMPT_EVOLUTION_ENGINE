#include "Tag.h"
#include <sstream>

// Constructors
Tag::Tag() : name(""), frequency(0) {}

Tag::Tag(const std::string& tagName, int freq) : name(tagName), frequency(freq) {}

// Getters
std::string Tag::getName() const {
    return name;
}
int Tag::getFrequency() const {
    return frequency;
}
// Setters
void Tag::setName(const std::string& newName) {
    name = newName;
}
void Tag::setFrequency(int newFreq) {
    frequency = newFreq;
}
// Utility methods
void Tag::incrementFrequency() {
    frequency++;
}
std::string Tag::toString() const {
    std::ostringstream oss;
    oss << name << " (frequency: " << frequency << ")";
    return oss.str();
}
// Overloaded operators for sorting
bool Tag::operator<(const Tag& other) const {
    return frequency < other.frequency;
}

bool Tag::operator>(const Tag& other) const {
    return frequency > other.frequency;
}

bool Tag::operator==(const Tag& other) const {
    return name == other.name;
}
