// Music for the Fun Things game. Put audio files (MP3 recommended, 128–192 kbps)
// in public/fun-things/music/ and list them here, for example:
//   { title: "Song Name", artist: "Artist", src: "/fun-things/music/song.mp3" }
// One track loops forever. Several tracks play as a repeating playlist.
// While the list is empty, the music player is hidden.

export type Track = { title: string; artist?: string; src: string };

export const TRACKS: Track[] = [
  {
    title: "His Glory and My Good", src: "/fun-things/music/hisglory.mp3"
  }, {
    title: "Praise", src: "/fun-things/music/praise.mp3"
  }, {
    title: "Goodbye Yesterday", src: "/fun-things/music/goodbyeyesterday.mp3"
  }, {
    title: "Beautiful Things", src: "/fun-things/music/beautifulthings.mp3"
  }, {
    title: "One Day", src: "/fun-things/music/oneday.mp3"
  }
];

// The music speeds up as the levels rise (and the pieces fall faster). Each new
// song starts back at normal speed, then speeds up with the levels gained since.
export const RATE_PER_LEVEL = 0.04;
export const MAX_RATE = 1.5;

export function rateForLevelsGained(gained: number) {
  return Math.min(MAX_RATE, 1 + Math.max(0, gained) * RATE_PER_LEVEL);
}
