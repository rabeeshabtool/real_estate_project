
import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

async function main() {
    console.log("Starting comprehensive data seeding...");

    // 1. Get existing builders
    const kings = await prisma.builder.findUnique({ where: { builderIdFormatted: "KB-BLD-001" } });
    const urban = await prisma.builder.findUnique({ where: { builderIdFormatted: "UD-BLD-001" } });

    if (!kings || !urban) {
        throw new Error("Base hierarchy not found. Please run seed-hierarchy.ts first.");
    }

    const builders = [kings, urban];

    // 2. Generate Projects
    console.log("Generating Projects...");
    const projectTypes = ["HOUSING_SOCIETY", "APARTMENT", "VILLA", "COMMERCIAL", "MIXED_USE"];
    const cities = ["Karachi", "Lahore", "Islamabad"];

    for (const builder of builders) {
        const projectCount = builder.builderIdFormatted === "KB-BLD-001" ? 3 : 1;

        for (let i = 1; i <= projectCount; i++) {
            const type = projectTypes[Math.floor(Math.random() * projectTypes.length)];
            const city = cities[Math.floor(Math.random() * cities.length)];

            const project = await prisma.project.create({
                data: {
                    projectIdFormatted: `PRJ-${builder.builderIdFormatted.split('-')[0]}-${i.toString().padStart(3, '0')}`,
                    name: `${builder.name} ${type.replace('_', ' ')} ${i}`,
                    type: type,
                    launchStatus: "LAUNCHED",
                    possessionStatus: "ON_GOING",
                    city: city,
                    area: "DHA Phase " + (Math.floor(Math.random() * 8) + 1),
                    builderId: builder.id,
                    phases: {
                        create: [
                            {
                                name: "Phase 1",
                                blocks: {
                                    create: [
                                        { name: "Block A" },
                                        { name: "Block B" }
                                    ]
                                }
                            }
                        ]
                    }
                },
                include: {
                    phases: {
                        include: {
                            blocks: true
                        }
                    }
                }
            });

            console.log(`  Created Project: ${project.name}`);

            // 3. Generate Inventory for each project
            const blocks = project.phases[0].blocks;
            const unitTypes = ["PLOT", "FLAT", "SHOP"];

            for (const block of blocks) {
                for (let j = 1; j <= 10; j++) {
                    const unitType = unitTypes[Math.floor(Math.random() * unitTypes.length)];
                    const price = Math.floor(Math.random() * 5000000) + 1000000;

                    const unit = await prisma.inventory.create({
                        data: {
                            unitIdFormatted: `${project.projectIdFormatted}-${block.name.slice(-1)}-${j.toString().padStart(3, '0')}`,
                            unitType: unitType,
                            unitNumber: `${block.name.slice(-1)}-${j}`,
                            status: j % 3 === 0 ? "SOLD" : "AVAILABLE",
                            price: price,
                            bookingAmount: price * 0.1,
                            projectId: project.id,
                            blockId: block.id,
                            builderId: builder.id,
                            attributes: JSON.stringify({
                                size: "125 Sq Yards",
                                category: "Residential"
                            })
                        }
                    });

                    // 4. If SOLD, create a Booking and some Payments
                    if (unit.status === "SOLD") {
                        const booking = await prisma.booking.create({
                            data: {
                                customerName: "Customer " + Math.floor(Math.random() * 1000),
                                amountReceived: unit.bookingAmount,
                                paymentMode: "BANK_TRANSFER",
                                unitId: unit.id,
                                payments: {
                                    create: [
                                        {
                                            amount: unit.bookingAmount,
                                            paymentMode: "BANK_TRANSFER",
                                            description: "Booking Amount"
                                        }
                                    ]
                                },
                                installments: {
                                    create: Array.from({ length: 12 }).map((_, idx) => ({
                                        dueDate: new Date(Date.now() + (idx + 1) * 30 * 24 * 60 * 60 * 1000),
                                        amount: (Number(unit.price) - Number(unit.bookingAmount)) / 12,
                                        status: idx < 2 ? "PAID" : "PENDING",
                                        paidAmount: idx < 2 ? (Number(unit.price) - Number(unit.bookingAmount)) / 12 : 0
                                    }))
                                }
                            },
                            include: {
                                installments: true
                            }
                        });

                        // Add payments for the PAID installments
                        for (const inst of booking.installments.filter(it => it.status === "PAID")) {
                            await prisma.payment.create({
                                data: {
                                    bookingId: booking.id,
                                    amount: inst.amount,
                                    paymentMode: "BANK_TRANSFER",
                                    description: `Installment Payment - ${inst.dueDate.toLocaleDateString()}`
                                }
                            });
                        }
                    }
                }
            }
        }
    }

    console.log("Seeding complete!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
