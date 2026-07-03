const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60000);

const parseTimeParts = (timeValue, fallbackHour) => {
  if (typeof timeValue === "string" && /^\d{2}:\d{2}$/.test(timeValue)) {
    const [hour, minute] = timeValue.split(":").map(Number);
    return { hour, minute };
  }

  return { hour: Number(fallbackHour) || 0, minute: 0 };
};

const getMinutesFromMidnight = (date) => date.getHours() * 60 + date.getMinutes();

const buildRoundRobinPairs = (teams) => {
  const queue = [...teams];

  if (queue.length % 2 !== 0) {
    queue.push(null);
  }

  const rounds = [];
  const totalRounds = queue.length - 1;
  const half = queue.length / 2;

  for (let round = 0; round < totalRounds; round += 1) {
    const matches = [];

    for (let index = 0; index < half; index += 1) {
      const home = queue[index];
      const away = queue[queue.length - 1 - index];

      if (home && away) {
        matches.push([home, away]);
      }
    }

    rounds.push(matches);
    queue.splice(1, 0, queue.pop());
  }

  return rounds;
};

export const generateConflictFreeSchedule = ({
  teams,
  sportCategory,
  startDate,
  venues,
  slotMinutes = 90,
  dailyStartHour = 9,
  dailyEndHour = 18,
  dailyStartTime,
  dailyEndTime,
}) => {
  if (teams.length < 2) {
    throw new Error(`At least 2 teams are required to schedule ${sportCategory}`);
  }

  const rounds = buildRoundRobinPairs(teams);
  const normalizedVenues = venues.length ? venues : [`${sportCategory} Arena`];
  const startTime = parseTimeParts(dailyStartTime, dailyStartHour);
  const endTime = parseTimeParts(dailyEndTime, dailyEndHour);
  const endMinutes = endTime.hour * 60 + endTime.minute;
  const matches = [];
  let cursor = new Date(startDate);
  cursor.setHours(startTime.hour, startTime.minute, 0, 0);

  for (const round of rounds) {
    const usedInRound = new Set();
    let venueIndex = 0;

    for (const [teamA, teamB] of round) {
      if (usedInRound.has(teamA._id.toString()) || usedInRound.has(teamB._id.toString())) {
        cursor = addMinutes(cursor, slotMinutes);
      }

      if (getMinutesFromMidnight(cursor) >= endMinutes) {
        cursor.setDate(cursor.getDate() + 1);
        cursor.setHours(startTime.hour, startTime.minute, 0, 0);
      }

      matches.push({
        sportCategory,
        teamA: {
          registrationId: teamA._id,
          collegeId: teamA.collegeId._id,
          collegeName: teamA.collegeId.collegeName,
          players: teamA.teamList,
        },
        teamB: {
          registrationId: teamB._id,
          collegeId: teamB.collegeId._id,
          collegeName: teamB.collegeId.collegeName,
          players: teamB.teamList,
        },
        date: new Date(cursor),
        time: cursor.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        venue: normalizedVenues[venueIndex % normalizedVenues.length],
        status: "Scheduled",
      });

      usedInRound.add(teamA._id.toString());
      usedInRound.add(teamB._id.toString());
      venueIndex += 1;
      cursor = addMinutes(cursor, slotMinutes);
    }

    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(startTime.hour, startTime.minute, 0, 0);
  }

  return matches;
};
