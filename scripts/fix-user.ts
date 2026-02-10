import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const result = await prisma.user.updateMany({
        where: { email: "admin@kingbuilders.com" },
        data: { email: "admin@kingsbuilders.com" },
    });
    console.log(`Updated ${result.count} user(s).`);

    // Also check if admin@scitforte.com exists, if not, create it if you want,
    // but for now let's just fix the typo and check.
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
