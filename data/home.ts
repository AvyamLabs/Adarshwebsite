import { people } from "@/data/people";

export const homePageData = {
  heroImage:
    "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=2400&q=90",
  stats: [
    { id: "students", value: 1280, suffix: "+" },
    {
      id: "teachers",
      value: people.filter(
        (person) =>
          person.category === "principal" ||
          person.category === "higher_secondary" ||
          person.category === "secondary",
      ).length,
      suffix: "+",
    },
    { id: "years", value: 28, suffix: "+" },
    { id: "results", value: 98, suffix: "%" },
  ],
  extracurriculars: [
    { id: "arts", icon: "music" },
    { id: "sports", icon: "trophy" },
    { id: "innovation", icon: "lightbulb" },
  ],
} as const;

export const homeMetadata = {
  title: "Adarsh School | A Place to Learn and Grow",
  description:
    "Discover Adarsh School, where students learn with curiosity, grow with confidence, and prepare for a brighter future.",
  imageAlt: "A welcoming school campus",
};
