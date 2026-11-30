// Scored sport ids (keep in sync with hasScores entries in src/utils/sports.js).
const SCORED_SPORT_IDS = [
  "football",
  "mens-basketball",
  "womens-basketball",
  "baseball",
];

function normalizeSportIds(input) {
  if (!Array.isArray(input)) {
    return { error: "sportIds must be an array." };
  }
  const sportIds = [...new Set(input.map((id) => String(id).trim()).filter(Boolean))];
  if (sportIds.length === 0) {
    return { error: "Pick at least one sport." };
  }
  const invalid = sportIds.find((id) => !SCORED_SPORT_IDS.includes(id));
  if (invalid) {
    return { error: `Unknown sport: ${invalid}` };
  }
  return { sportIds };
}

module.exports = { SCORED_SPORT_IDS, normalizeSportIds };