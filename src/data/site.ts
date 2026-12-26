export const site = {
  name: "Pareto2080",
  tagline: "Learn what matters.",
  url: "https://pareto2080.com",
  description:
    "Focused technology books, practical learning roadmaps and hands-on exercises designed to help you learn what matters.",
  founder: {
    name: "Bhushan Poojary",
    role: "Founder and author",
    bio: [
      "Bhushan Poojary is a software engineer with more than 18 years of industry experience and a passion for teaching. His professional focus includes .NET, multithreading, Azure and enterprise application development.",
      "He teaches online courses on Udemy and is an independent physics researcher. Pareto2080 grew out of a simple observation: most learners do not need every detail of a technology first. They need the few ideas that make the rest easier to learn.",
    ],
    links: [
      { label: "Udemy instructor profile", href: "https://www.udemy.com/user/bhushan-poojary/" },
      { label: "Personal website", href: "https://www.bhushanpoojary.in/" },
    ],
  },
  contact: {
    email: "pareto2080books@outlook.com",
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "Books", href: "/books/" },
    { label: "Categories", href: "/categories/" },
    { label: "Learning Paths", href: "/learning-paths/" },
    { label: "Free Resources", href: "/free-resources/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];
