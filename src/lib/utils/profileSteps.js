export const profileSteps = [
  { step: 1, label: "Basic Info" },
  { step: 2, label: "Personal Details" },
  { step: 3, label: "Education & Career" },
  { step: 4, label: "Family Details" },
  { step: 5, label: "Location & Contact" },
  { step: 6, label: "Partner Preferences" },
  { step: 7, label: "About Me" },
  { step: 8, label: "Upload Photos" },
];

export const getStepPath = (stepNumber) => `/profile/${stepNumber}`;
