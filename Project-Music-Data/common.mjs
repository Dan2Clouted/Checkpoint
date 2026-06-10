import { getSong } from "./data.mjs";

export function getMostListenedSong(listenEvents) {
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
