export const siteConfig = {
  name: "LearnHub",
  description:
    "Marketplace kursus online tempat instruktur bisa membuat dan menjual kursus, dan siswa bisa belajar keterampilan baru kapan saja dan di mana saja.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/og.png",
  links: {
    twitter: "https://twitter.com/learnhub",
    github: "https://github.com/learnhub",
  },
  mainNav: [
    { title: "Courses", href: "/courses" },
    { title: "Categories", href: "/categories" },
    { title: "Become an Instructor", href: "/become-instructor" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
