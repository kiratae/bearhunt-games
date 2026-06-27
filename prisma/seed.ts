import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.game.upsert({
    where: { id: "blackjack" },
    update: {},
    create: {
      id: "blackjack",
      name: "Blackjack",
      description: "Classic card game. Get closer to 21 than the dealer without going over.",
      minPlayers: 2,
      maxPlayers: 2,
      isActive: true,
    },
  });

  await prisma.game.upsert({
    where: { id: "botswana" },
    update: {},
    create: {
      id: "botswana",
      name: "Botswana",
      description:
        "Safari party game by Reiner Knizia. Play cards to change animal values, grab figurines strategically, score points at round end.",
      minPlayers: 2,
      maxPlayers: 5,
      isActive: true,
    },
  });

  console.log("Seed complete");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
