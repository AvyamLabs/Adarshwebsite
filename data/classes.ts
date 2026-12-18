import type { ClassNode } from "@/types";

const subjects = (grade: string, names: string[]): ClassNode[] =>
  names.map((title, index) => ({
    id: `${grade}-${index + 1}`,
    title,
    kind: "subject",
    syllabus_url: `/syllabus/${grade.toLowerCase()}-${index + 1}.pdf`,
  }));

export const classTree: ClassNode[] = [
  {
    id: "std-9",
    title: "Standard 9",
    kind: "grade",
    grade_level: 9,
    description: "Core subjects and foundational learning for secondary school.",
    children: subjects("std-9", [
      "English",
      "Gujarati",
      "Mathematics",
      "Science",
      "Social Science",
      "Sanskrit",
    ]),
  },
  {
    id: "std-10",
    title: "Standard 10",
    kind: "grade",
    grade_level: 10,
    description: "A balanced curriculum supporting board examination readiness.",
    children: subjects("std-10", [
      "English",
      "Gujarati",
      "Mathematics",
      "Science",
      "Social Science",
      "Sanskrit",
    ]),
  },
  {
    id: "std-11",
    title: "Standard 11",
    kind: "grade",
    grade_level: 11,
    description: "Choose a stream and build a strong foundation for higher studies.",
    children: [
      {
        id: "std-11-science",
        title: "Science",
        kind: "stream",
        children: [
          {
            id: "std-11-science-a",
            title: "Group A - Mathematics",
            kind: "stream",
            children: subjects("std-11-science-a", [
              "Physics",
              "Chemistry",
              "Mathematics",
              "English",
            ]),
          },
          {
            id: "std-11-science-b",
            title: "Group B - Biology",
            kind: "stream",
            children: subjects("std-11-science-b", ["Physics", "Chemistry", "Biology", "English"]),
          },
        ],
      },
      {
        id: "std-11-commerce",
        title: "Commerce",
        kind: "stream",
        children: subjects("std-11-commerce", [
          "Accountancy",
          "Business Studies",
          "Statistics",
          "English",
        ]),
      },
      {
        id: "std-11-arts",
        title: "Arts",
        kind: "stream",
        children: subjects("std-11-arts", ["History", "Geography", "Sociology", "English"]),
      },
    ],
  },
  {
    id: "std-12",
    title: "Standard 12",
    kind: "grade",
    grade_level: 12,
    description: "Advanced study and guidance for students preparing for their next step.",
    children: [
      {
        id: "std-12-science",
        title: "Science",
        kind: "stream",
        children: [
          {
            id: "std-12-science-a",
            title: "Group A - Mathematics",
            kind: "stream",
            children: subjects("std-12-science-a", [
              "Physics",
              "Chemistry",
              "Mathematics",
              "English",
            ]),
          },
          {
            id: "std-12-science-b",
            title: "Group B - Biology",
            kind: "stream",
            children: subjects("std-12-science-b", ["Physics", "Chemistry", "Biology", "English"]),
          },
        ],
      },
      {
        id: "std-12-commerce",
        title: "Commerce",
        kind: "stream",
        children: subjects("std-12-commerce", [
          "Accountancy",
          "Business Studies",
          "Statistics",
          "English",
        ]),
      },
      {
        id: "std-12-arts",
        title: "Arts",
        kind: "stream",
        children: subjects("std-12-arts", ["History", "Geography", "Sociology", "English"]),
      },
    ],
  },
];
