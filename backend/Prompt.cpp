#include "Prompt.h"
#include <sstream>
#include <algorithm>

// Static counter for unique IDs
static int nextId = 1;

// Constructors
Prompt::Prompt() : text(""), rating(0.0), id(nextId++) {}

Prompt::Prompt(const std::string& promptText, const std::vector<std::string>& promptTags) 
    : text(promptText), tags(promptTags), rating(0.0), id(nextId++) {}

// Getters
std::string Prompt::getText() const {
    return text;
}

std::vector<std::string> Prompt::getTags() const {
    return tags;
}

double Prompt::getRating() const {
    return rating;
}

int Prompt::getId() const {
    return id;
}

// Setters
void Prompt::setText(const std::string& newText) {
    text = newText;
}

void Prompt::setTags(const std::vector<std::string>& newTags) {
    tags = newTags;
}

void Prompt::setRating(double newRating) {
    rating = newRating;
}

void Prompt::setId(int newId) {
    id = newId;
}

// Utility methods
void Prompt::addTag(const std::string& tag) {
    // Check if tag already exists
    if (std::find(tags.begin(), tags.end(), tag) == tags.end()) {
        tags.push_back(tag);
    }
}

std::string Prompt::toString() const {
    std::ostringstream oss;
    oss << "ID: " << id << "\n";
    oss << "Text: " << text << "\n";
    oss << "Rating: " << rating << "\n";
    oss << "Tags: ";
    for (size_t i = 0; i < tags.size(); ++i) {
        oss << tags[i];
        if (i < tags.size() - 1) oss << ", ";
    }
    oss << "\n";
    return oss.str();
}

// Overloaded operators for sorting
bool Prompt::operator<(const Prompt& other) const {
    return rating < other.rating;
}

bool Prompt::operator>(const Prompt& other) const {
    return rating > other.rating;
}

bool Prompt::operator==(const Prompt& other) const {
    return id == other.id;
}
