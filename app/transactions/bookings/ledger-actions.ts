"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getBookingLedger(bookingId: string) {
    try {
        const booking = await db.booking.findUnique({
            where: { id: bookingId },
            include: {
                unit: {
                    include: {
                        project: true,
                        block: true
                    }
                },
                payments: {
                    orderBy: { paymentDate: "desc" }
                },
                installments: {
                    orderBy: { dueDate: "asc" }
                }
            } as any
        })

        if (!booking) return null

        const totalPaid = (booking as any).payments.reduce((acc: number, p: any) => acc + Number(p.amount), 0)
        const totalAmount = Number((booking as any).unit.price)
        const balance = totalAmount - totalPaid

        return {
            ...booking,
            summary: {
                totalAmount,
                totalPaid,
                balance
            }
        }
    } catch (error) {
        console.error("Failed to fetch booking ledger:", error)
        return null
    }
}

export async function addInstallment(bookingId: string, data: { dueDate: Date, amount: number }) {
    try {
        await (db as any).installment.create({
            data: {
                bookingId,
                dueDate: data.dueDate,
                amount: data.amount,
                status: "PENDING"
            }
        })
        revalidatePath(`/transactions/bookings/${bookingId}/ledger`)
        return { success: true }
    } catch (error) {
        return { success: false, error: "Failed to add installment" }
    }
}

export async function recordPayment(bookingId: string, data: { amount: number, mode: string, receiptNo?: string, description?: string, paymentDate?: Date }) {
    try {
        const amount = Number(data.amount);

        // 1. Create the payment record
        await db.payment.create({
            data: {
                bookingId,
                amount: amount,
                paymentMode: data.mode,
                receiptNo: data.receiptNo,
                description: data.description,
                paymentDate: data.paymentDate || new Date()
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

        let remainingPayment = amount;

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
            const totalPaid = (booking as any).payments.reduce((acc: any, p: any) => acc + Number(p.amount), 0);
            const unitPrice = Number((booking as any).unit.price);

            if (totalPaid >= unitPrice) {
                await db.inventory.update({
                    where: { id: booking.unitId },
                    data: { status: "SOLD" }
                });
            }
        }

        revalidatePath(`/transactions/bookings/${bookingId}/ledger`);
        revalidatePath(`/transactions/payments`);

        return { success: true };
    } catch (error) {
        console.error("Failed to record payment:", error);
        return { success: false, error: "Failed to record payment" };
    }
}
