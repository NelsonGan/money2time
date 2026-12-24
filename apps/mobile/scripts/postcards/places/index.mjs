// Every postcard, by region. What a place may show, and may not:
//
// - No flags, no emblems and no portraits, so a card is a place and not a
//   statement about it. A statue that is the landmark may stand: Liberty, the
//   chariot on the Brandenburg Gate, the king on his column in Warsaw.
// - No god or holy figure that people pray to. A temple, church or mosque
//   appears as the building it is, in its own colours.
// - No casino (this is a money app), no rock or statue whose people or owners
//   ask not to see it sold (Uluru, tiki, the Little Mermaid, Christ the
//   Redeemer), and nothing that takes a side in a border.
// - What moves and flies is from there too: a wau bulan over Kuala Lumpur, a
//   painted lorry in Lahore, a minibus taxi in Cape Town.
import americasOceania from './americas-oceania.mjs';
import eastAsia from './east-asia.mjs';
import northEastEurope from './north-east-europe.mjs';
import southEastAsia from './south-east-asia.mjs';
import southWestAsiaAfrica from './south-west-asia-africa.mjs';
import westEurope from './west-europe.mjs';

export default [
  ...southEastAsia,
  ...eastAsia,
  ...southWestAsiaAfrica,
  ...westEurope,
  ...northEastEurope,
  ...americasOceania,
];
