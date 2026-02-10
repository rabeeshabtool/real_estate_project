
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("Seeding hierarchy...");

    // passwords
    const password = await hash("adminpassword123", 12);
    const urbanPassword = await hash("urbanpassword123", 12);
    const subPassword = await hash("accpassword123", 12);

    // 1. Create Kings Builders
    const kings = await prisma.builder.upsert({
        where: { builderIdFormatted: "KB-BLD-001" },
        update: {},
        create: {
            name: "Kings Builders",
            builderIdFormatted: "KB-BLD-001",
            type: "DEVELOPER",
            status: "ACTIVE",
            projectLimit: 5,
        },
    });
    console.log("Created/Found Builder: Kings Builders");

    // 2. Kings Admin
    await prisma.user.upsert({
        where: { email: "admin@kingsbuilders.com" },
        update: {
            builderId: kings.id,
            role: "BUILDER_ADMIN"
        },
        create: {
            email: "admin@kingsbuilders.com",
            name: "Kings Admin",
            password: password,
            role: "BUILDER_ADMIN",
            builderId: kings.id,
        },
    });

    // 3. Kings Accountant
    await prisma.user.upsert({
        where: { email: "accountant@kingsbuilders.com" },
        update: {
            builderId: kings.id,
            role: "STAFF"
        },
        create: {
            email: "accountant@kingsbuilders.com",
            name: "Kings Accountant",
            password: subPassword,
            role: "STAFF",
            builderId: kings.id,
        },
    });

    // 4. Create Urban Developers
    const urban = await prisma.builder.upsert({
        where: { builderIdFormatted: "UD-BLD-001" },
        update: {},
        create: {
            name: "Urban Developers",
            builderIdFormatted: "UD-BLD-001",
            type: "DEVELOPER",
            status: "ACTIVE",
            projectLimit: 2,
        },
    });
    console.log("Created/Found Builder: Urban Developers");

    // 5. Urban Admin
    await prisma.user.upsert({
        where: { email: "admin@urbandevelopers.com" },
        update: {
            builderId: urban.id,
            role: "BUILDER_ADMIN"
        },
        create: {
            email: "admin@urbandevelopers.com",
            name: "Urban Admin",
            password: urbanPassword,
            role: "BUILDER_ADMIN",
            builderId: urban.id,
        },
    });

    // 6. Super Admin (Global)
    // Super admin might not belong to a builder, or belongs to a special one.
    // For now, let's leave builderId null for Super Admin if schema allows, or create a 'Scit Forte' builder.
    // Schema: builderId String? -> Nullable.
    await prisma.user.upsert({
        where: { email: "admin@scitforte.com" },
        update: { role: "SUPER_ADMIN" },
        create: {
            email: "admin@scitforte.com",
            name: "Super Admin",
            password: password, // reusing same hash for simplicity
            role: "SUPER_ADMIN",
        }
    });

    console.log("Hierarchy seeding complete.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
