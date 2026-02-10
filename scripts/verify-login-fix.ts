import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany({
        where: {
            email: {
                in: ["admin@kingsbuilders.com", "admin@scitforte.com", "admin@urbandevelopers.com"]
            }
        }
    });

    console.log("Found users:");
    users.forEach(u => console.log(`- ${u.email} (${u.role})`));

    const kingsAdmin = users.find(u => u.email === "admin@kingsbuilders.com");
    if (kingsAdmin) {
        console.log("SUCCESS: admin@kingsbuilders.com found.");
    } else {
        console.log("FAILURE: admin@kingsbuilders.com NOT found.");
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
