"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createBooking(data: any) {
    try {
        const {
            customerName,
            customerCnic,
            customerPhone,
            amountReceived,
            paymentMode,
            receiptNo,
            holdExpiresAt,
            unitId,
            installmentCount = 0
        } = data;

        // 1. Get unit price
        const unit = await db.inventory.findUnique({
            where: { id: unitId },
            select: { price: true }
        });

        if (!unit) throw new Error("Unit not found");

        // 2. Create the booking
        const booking = await db.booking.create({
            data: {
                customerName,
                customerCnic,
                customerPhone,
                amountReceived,
                paymentMode,
                receiptNo,
                holdExpiresAt: holdExpiresAt ? new Date(holdExpiresAt) : null,
                unitId
            }
        });

        // 3. Update Inventory status
        const newStatus = holdExpiresAt ? "ON_HOLD" : "BOOKED";
        await db.inventory.update({
            where: { id: unitId },
            data: { status: newStatus }
        });

        // 4. Record the initial payment in ledger
        await (db as any).payment.create({
            data: {
                bookingId: booking.id,
                amount: amountReceived,
                paymentMode,
                receiptNo,
                description: "Booking Initial Payment",
                paymentDate: new Date()
            }
        });

        // 5. Generate installments if count > 0
        if (installmentCount > 0) {
            const remainingBalance = Number(unit.price) - Number(amountReceived);
            const installmentAmount = remainingBalance / installmentCount;

            for (let i = 1; i <= installmentCount; i++) {
                const dueDate = new Date();
                dueDate.setMonth(dueDate.getMonth() + i);

                await (db as any).installment.create({
                    data: {
                        bookingId: booking.id,
                        amount: installmentAmount,
                        dueDate,
                        status: "PENDING",
                        paidAmount: 0
                    }
                });
            }
        }

        revalidatePath("/transactions/bookings");
        revalidatePath("/inventory");
        revalidatePath(`/transactions/bookings/${booking.id}/ledger`);

        return { success: true, booking };
    } catch (error: any) {
        console.error("Failed to create booking:", error);
        return { success: false, error: error.message };
    }
}

export async function getBookings() {
    try {
        const bookings = await db.booking.findMany({
            include: {
                unit: {
                    include: {
                        project: true,
                        block: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        return bookings;
    } catch (error) {
        console.error("Failed to fetch bookings:", error);
        return [];
    }
}

export async function getUnitForBooking(unitId: string) {
    try {
        const unit = await db.inventory.findUnique({
            where: { id: unitId },
            include: {
                project: true,
                block: true
            }
        });
        return unit;
    } catch (error) {
        console.error("Failed to fetch unit for booking:", error);
        return null;
    }
}
