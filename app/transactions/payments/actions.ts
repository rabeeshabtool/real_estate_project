"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createPayment(data: any) {
    try {
        const {
            amount,
            paymentDate,
            paymentMode,
            receiptNo,
            description,
            bookingId
        } = data;

        const numAmount = Number(amount);

        // 1. Create the payment
        const payment = await db.payment.create({
            data: {
                amount: numAmount,
                paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
                paymentMode,
                receiptNo,
                description,
                bookingId
            }
        });

        // 2. Fetch all PENDING or PARTIAL installments for this booking, ordered by due date
        const installments = await (db as any).installment.findMany({
            where: {
                bookingId,
                status: { in: ["PENDING", "PARTIAL"] }
            },
            orderBy: { dueDate: "asc" }
        });

        let remainingPayment = numAmount;

        // 3. Allocate payment to installments
        for (const inst of installments) {
            if (remainingPayment <= 0) break;

            const dueAmount = Number(inst.amount) - Number(inst.paidAmount);

            if (remainingPayment >= dueAmount) {
                // Fully pay this installment
                await (db as any).installment.update({
                    where: { id: inst.id },
                    data: {
                        paidAmount: Number(inst.amount),
                        status: "PAID"
                    }
                });
                remainingPayment -= dueAmount;
            } else {
                // Partially pay this installment
                await (db as any).installment.update({
                    where: { id: inst.id },
                    data: {
                        paidAmount: Number(inst.paidAmount) + remainingPayment,
                        status: "PARTIAL"
                    }
                });
                remainingPayment = 0;
            }
        }

        // 4. Check if unit is fully paid and update its status to SOLD if so
        const booking = await db.booking.findUnique({
            where: { id: bookingId },
            include: {
                unit: true,
                payments: true
            }
        });

        if (booking) {
            const totalPaid = booking.payments.reduce((acc, p) => acc + Number(p.amount), 0);
            const unitPrice = Number(booking.unit.price);

            if (totalPaid >= unitPrice) {
                await db.inventory.update({
                    where: { id: booking.unitId },
                    data: { status: "SOLD" }
                });
            }
        }

        revalidatePath("/transactions/payments");
        revalidatePath("/transactions/bookings");
        revalidatePath(`/transactions/bookings/${bookingId}/ledger`);

        return { success: true, payment };
    } catch (error: any) {
        console.error("Failed to create payment:", error);
        return { success: false, error: error.message };
    }
}

export async function getPayments() {
    try {
        const payments = await db.payment.findMany({
            include: {
                booking: {
                    include: {
                        unit: {
                            include: {
                                project: true,
                                block: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                paymentDate: "desc"
            }
        });
        return payments;
    } catch (error) {
        console.error("Failed to fetch payments:", error);
        return [];
    }
}

export async function getBookingsForPayment() {
    try {
        const bookings = await db.booking.findMany({
            include: {
                unit: {
                    include: {
                        project: true
                    }
                },
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return bookings;
    } catch (error) {
        console.error("Failed to fetch bookings for payment:", error);
        return [];
    }
}
