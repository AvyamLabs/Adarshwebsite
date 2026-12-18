export const aboutPageData = {
  bannerImage:
    "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=2400&q=85",
  schoolImage:
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=85",
  missionImage:
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=85",
  visionImage:
    "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1000&q=85",
  journeyPoster:
    "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=85",
  journeyVideo: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  facilities: [
    { id: "library", icon: "library" },
    { id: "scienceLab", icon: "scienceLab" },
    { id: "sports", icon: "sports" },
  ],
  timeline: [
    { id: "foundation", date: "1998" },
    { id: "newSpaces", date: "2010" },
    { id: "today", date: "Today" },
  ],
  alumni: [
    {
      id: "alumni-01",
      name: "Aarav Mehta",
      batch: "2020",
      photo:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85",
      achievementId: "alumni1",
    },
    {
      id: "alumni-02",
      name: "Nisha Patel",
      batch: "2018",
      photo:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85",
      achievementId: "alumni2",
    },
    {
      id: "alumni-03",
      name: "Dhruv Shah",
      batch: "2023",
      photo:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=720&q=85",
      achievementId: "alumni3",
    },
  ],
} as const;
