#!/bin/bash

# Create features directory if it doesn't exist
mkdir -p src/features

# List of features to create based on routes
features=(
  "home"
  "about"
  "staff"
  "programs"
  "services"
  "events"
  "missions"
  "contact"
  "partner"
  "help"
  "experience"
  "donations"
  "pantry"
  "food-pantry"
  "clothing-pantry"
  "volunteer-opportunities"
  "volunteer-opportunity-detail"
  "auth"
  "profile"
  "dashboard"
  "admin-dashboard"
  "not-found"
)

# Create each feature folder
for feature in "${features[@]}"; do
  mkdir -p "src/features/$feature"
  echo "Created src/features/$feature"
done

echo "All feature directories created successfully!"