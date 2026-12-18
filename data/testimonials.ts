import type { Testimonial } from "@/types";

export const testimonials: Testimonial[] = [
  {
    id: "testimonial-01",
    name: "Aarav Mehta",
    role: "Alumni, Engineering Graduate",
    batch_year: 2020,
    text: "My teachers encouraged me to stay curious and ask better questions. That confidence continues to guide me today.",
    photo_url:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    type: "alumni",
    is_visible: true,
  },
  {
    id: "testimonial-02",
    name: "Nisha Patel",
    role: "Parent",
    text: "The school creates a caring environment where children are encouraged to learn at their own pace and take part in new activities.",
    photo_url:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80",
    type: "parent",
    is_visible: true,
  },
  {
    id: "testimonial-03",
    name: "Dhruv Shah",
    role: "Alumni, Science Student",
    batch_year: 2023,
    text: "Practical lessons and patient guidance helped me discover a real interest in science.",
    photo_url:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80",
    type: "alumni",
    is_visible: true,
  },
  {
    id: "testimonial-04",
    name: "Pooja Desai",
    role: "Parent",
    text: "We appreciate the open communication between the school and families, and the attention given to every student.",
    photo_url:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=240&q=80",
    type: "parent",
    is_visible: true,
  },
];
