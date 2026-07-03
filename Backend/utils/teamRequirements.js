export const sportPlayerRequirements = {
  Cricket: 15,
  Badminton: 2,
  Football: 15,
  Basketball: 5,
  Volleyball: 6,
};

export const getRequiredPlayers = (sportCategory) => sportPlayerRequirements[sportCategory];
