import { getUserIDs, getListenEvents, getSong } from "./data.mjs";

window.onload = function () {
  const select = document.getElementById("user-select");
  const userIDs = getUserIDs();

  userIDs.forEach(function (id) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = "User " + id;
    select.appendChild(option);
  });

  select.addEventListener("change", function () {
    const selectedUser = select.value;
    if (selectedUser) {
      displayUserData(selectedUser);
    }
  });
};

function displayUserData(userID) {
  const results = document.getElementById("results");
  const listenEvents = getListenEvents(userID);

  if (listenEvents.length === 0) {
    results.innerHTML = "<p>This user didn't listen to any songs.</p>";
    return;
  }

  let html = "";
  html +=
    "<p>Most listened song (count): " +
    getMostListenedSong(listenEvents) +
    "</p>";
  html +=
    "<p>Most listened artist (count): " +
    getMostListenedArtist(listenEvents) +
    "</p>";
  html +=
    "<p>Most listened song (time): " +
    getMostListenedSongByTime(listenEvents) +
    "</p>";
  html +=
    "<p>Most listened artist (time): " +
    getMostListenedArtistByTime(listenEvents) +
    "</p>";
  html += "<p>Longest streak: " + getLongestStreak(listenEvents) + "</p>";

  const fridaySong = getFridayNightSongByCount(listenEvents);
  if (fridaySong) {
    html +=
      "<p>Most listened song Friday night (count): " + fridaySong + "</p>";
  }
  const fridaySongByTime = getFridayNightSongByTime(listenEvents);
  if (fridaySongByTime) {
    html +=
      "<p>Most listened song Friday night (time): " + fridaySongByTime + "</p>";
  }

  const genres = getTopGenres(listenEvents);
  html +=
    "<p>Top " +
    (genres.length === 3 ? "3" : genres.length) +
    " genres: " +
    genres.join(", ") +
    "</p>";

  const everydaySongs = getEverydaySongs(listenEvents);
  if (everydaySongs.length > 0) {
    html += "<p>Listened to every day: " + everydaySongs.join(", ") + "</p>";
  }
  results.innerHTML = html;
}
function getMostListenedSong(listenEvents) {
  const songCounts = {};

  listenEvents.forEach(function (event) {
    const id = event.song_id;
    songCounts[id] = (songCounts[id] || 0) + 1;
  });

  const topSongID = Object.keys(songCounts).reduce(function (a, b) {
    return songCounts[a] > songCounts[b] ? a : b;
  });

  const song = getSong(topSongID);
  return song.artist + " - " + song.title;
}

function getMostListenedArtist(listenEvents) {
  const artistCounts = {};

  listenEvents.forEach(function (event) {
    const song = getSong(event.song_id);
    const artist = song.artist;
    artistCounts[artist] = (artistCounts[artist] || 0) + 1;
  });

  return Object.keys(artistCounts).reduce(function (a, b) {
    return artistCounts[a] > artistCounts[b] ? a : b;
  });
}

function getMostListenedSongByTime(listenEvents) {
  const songTimes = {};

  listenEvents.forEach(function (event) {
    const song = getSong(event.song_id);
    songTimes[event.song_id] =
      (songTimes[event.song_id] || 0) + song.duration_seconds;
  });

  const topSongID = Object.keys(songTimes).reduce(function (a, b) {
    return songTimes[a] > songTimes[b] ? a : b;
  });

  const song = getSong(topSongID);
  return song.artist + " - " + song.title;
}

function getMostListenedArtistByTime(listenEvents) {
  const artistTimes = {};

  listenEvents.forEach(function (event) {
    const song = getSong(event.song_id);
    artistTimes[song.artist] =
      (artistTimes[song.artist] || 0) + song.duration_seconds;
  });

  return Object.keys(artistTimes).reduce(function (a, b) {
    return artistTimes[a] > artistTimes[b] ? a : b;
  });
}

function getFridayNightSongByCount(listenEvents) {
  const fridayEvents = listenEvents.filter(function (event) {
    const date = new Date(event.timestamp);
    const day = date.getDay();
    const hour = date.getHours();
    return (day === 5 && hour >= 17) || (day === 6 && hour < 4);
  });

  if (fridayEvents.length === 0) return null;

  const songCounts = {};
  fridayEvents.forEach(function (event) {
    songCounts[event.song_id] = (songCounts[event.song_id] || 0) + 1;
  });

  const topSongID = Object.keys(songCounts).reduce(function (a, b) {
    return songCounts[a] > songCounts[b] ? a : b;
  });

  const song = getSong(topSongID);
  return song.artist + " - " + song.title;
}

function getFridayNightSongByTime(listenEvents) {
  const fridayEvents = listenEvents.filter(function (event) {
    const date = new Date(event.timestamp);
    const day = date.getDay();
    const hour = date.getHours();
    return (day === 5 && hour >= 17) || (day === 6 && hour < 4);
  });

  if (fridayEvents.length === 0) return null;

  const songTimes = {};
  fridayEvents.forEach(function (event) {
    const song = getSong(event.song_id);
    songTimes[event.song_id] =
      (songTimes[event.song_id] || 0) + song.duration_seconds;
  });

  const topSongID = Object.keys(songTimes).reduce(function (a, b) {
    return songTimes[a] > songTimes[b] ? a : b;
  });

  const song = getSong(topSongID);
  return song.artist + " - " + song.title;
}

function getLongestStreak(listenEvents) {
  if (listenEvents.length === 0) return null;

  let maxStreak = 1;
  let currentStreak = 1;
  let maxSongID = listenEvents[0].song_id;

  for (let i = 1; i < listenEvents.length; i++) {
    if (listenEvents[i].song_id === listenEvents[i - 1].song_id) {
      currentStreak++;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
        maxSongID = listenEvents[i].song_id;
      }
    } else {
      currentStreak = 1;
    }
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title + " (length: " + maxStreak + ")";
}

function getTopGenres(listenEvents) {
  const genreCounts = {};

  listenEvents.forEach(function (event) {
    const song = getSong(event.song_id);
    genreCounts[song.genre] = (genreCounts[song.genre] || 0) + 1;
  });

  const sorted = Object.keys(genreCounts).sort(function (a, b) {
    return genreCounts[b] - genreCounts[a];
  });

  const topThree = sorted.slice(0, 3);
  return topThree;
}

function getEverydaySongs(listenEvents) {
  const dayMap = {};

  listenEvents.forEach(function (event) {
    const date = new Date(event.timestamp);
    const day = date.toDateString();
    if (!dayMap[day]) dayMap[day] = new Set();
    dayMap[day].add(event.song_id);
  });

  const days = Object.keys(dayMap);
  const allSongs = Array.from(dayMap[days[0]]);

  const everydaySongs = allSongs.filter(function (songID) {
    return days.every(function (day) {
      return dayMap[day].has(songID);
    });
  });

  return everydaySongs.map(function (songID) {
    const song = getSong(songID);
    return song.artist + " - " + song.title;
  });
}
