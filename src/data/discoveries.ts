/** Deep-space imagery used in the film. Credits mirror docs/CREDITS.md (licences read from Wikimedia Commons). */
export type Discovery = {
  id: "pillars" | "orion" | "whirlpool" | "andromeda";
  name: string;
  kind: string;
  image: string;
  distance: string;
  instrument: string;
  year: string;
  credit: string;
  blurb: string;
  coords: string;
  headline: string;
};

export const DISCOVERIES: Discovery[] = [
  {
    id: "pillars",
    name: "Pillars of Creation",
    kind: "Emission nebula · M16",
    image: "images/nebula_pillars.jpg",
    distance: "≈ 6,500 ly",
    instrument: "Hubble Space Telescope",
    year: "2014",
    credit: "NASA, ESA and the Hubble Heritage Team (STScI/AURA)",
    blurb: "Columns of cold gas and dust, light-years tall, where new stars are assembling.",
    coords: "RA 18h 18m · Dec −13° 49′",
    headline: "Where stars are born.",
  },
  {
    id: "orion",
    name: "Orion Nebula",
    kind: "Star-forming region · M42",
    image: "images/nebula_orion.jpg",
    distance: "≈ 1,350 ly",
    instrument: "Hubble Space Telescope",
    year: "2006",
    credit: "NASA, ESA, M. Robberto (STScI/ESA) and the HST Orion Treasury Project Team",
    blurb: "The nearest massive stellar nursery — visible to the naked eye as a soft smudge below Orion's belt.",
    coords: "RA 5h 35m · Dec −5° 23′",
    headline: "A nursery in the hunter's sword.",
  },
  {
    id: "whirlpool",
    name: "Whirlpool Galaxy",
    kind: "Spiral galaxy · M51",
    image: "images/galaxy_whirlpool.jpg",
    distance: "≈ 28 million ly",
    instrument: "Hubble Space Telescope",
    year: "2005",
    credit: "NASA and ESA",
    blurb: "A grand-design spiral caught in a slow gravitational dance with its smaller companion.",
    coords: "RA 13h 29m · Dec +47° 12′",
    headline: "A galaxy in mid‑embrace.",
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy",
    kind: "Spiral galaxy · M31",
    image: "images/galaxy_andromeda.jpg",
    distance: "≈ 2.5 million ly",
    instrument: "Ground-based · H-alpha",
    year: "",
    credit: "Adam Evans (CC BY 2.0)",
    blurb: "Our nearest large galactic neighbour — and the farthest object you can see without a telescope.",
    coords: "RA 0h 42m · Dec +41° 16′",
    headline: "Our neighbour, 2.5 million years away.",
  },
];
