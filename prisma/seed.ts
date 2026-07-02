import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ---- Categories ----
  const categories = [
    { name: "Programming", slug: "programming", icon: "code" },
    { name: "Design", slug: "design", icon: "palette" },
    { name: "Business", slug: "business", icon: "briefcase" },
    { name: "Marketing", slug: "marketing", icon: "megaphone" },
    { name: "Photography", slug: "photography", icon: "camera" },
    { name: "Music", slug: "music", icon: "music" },
    { name: "Personal Development", slug: "personal-development", icon: "user" },
    { name: "Health & Fitness", slug: "health-fitness", icon: "heart" },
  ];

  for (const cat of categories) {
    await db.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`✅ ${categories.length} categories created`);

  // ---- Admin user ----
  const adminEmail = "admin@learnhub.com";
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin user: ${adminEmail} (password: Admin123!)`);

  console.log("🌱 Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
