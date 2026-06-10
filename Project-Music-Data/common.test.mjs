import assert from "node:assert";
import test from "node:test";

import { getMostListenedSong } from "./common.mjs";

test("getMostListenedSong returns correct song for sample data", () => {
  const fakeEvents = [
    { song_id: "song-1" },
    { song_id: "song-1" },
    { song_id: "song-2" },
  ];
  assert.equal(getMostListenedSong(fakeEvents), "The King Blues - I Got Love");
});
