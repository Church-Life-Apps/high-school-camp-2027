// Placeholder testimonies from the design. Real content is still to come (README Q-17).
export type Testimony = { quote: string; name: string; role: string; place: string };

const PERSON = { name: "Jimmy Johns", role: "HIGH SCHOOLER", place: "BLOOMINGTON, IN" };

export const TESTIMONIES: Testimony[] = [
  { quote: "I came in not knowing anyone and left with brothers I can’t wait to go back to. Nothing like it.", ...PERSON },
  { quote: "This might be my favorite thing ever. Wow! Great!", ...PERSON },
  {
    quote: "This is the best thing ever! I love when we all go on the retreat! Gets me all riled up, I say! Riled up!",
    ...PERSON,
  },
  {
    quote: "High School Camp is for people like me, who like to just exist and follow 1 Corinthians 13 until my socks fall off.",
    ...PERSON,
  },
  { quote: "The singing, the games, the late-night talks. I’m counting down the days already.", ...PERSON },
];
