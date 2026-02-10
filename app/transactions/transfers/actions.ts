"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createTransfer(data: {
    fromCustomer: string
    toCustomer: string
    fromCnic?: string
    toCnic?: string
    transferFee?: number
    unitId: string
}) {
    try {
        const {
            fromCustomer,
            toCustomer,
            fromCnic,
            toCnic,
            transferFee,
            unitId
        } = data

        // 1. Create the transfer log
        const transfer = await db.transferLog.create({
            data: {
                fromCustomer,
                toCustomer,
                fromCnic,
                toCnic,
                transferFee,
                unitId,
                date: new Date()
            }
        })

        // 2. Update the latest booking for this unit with the new customer information
        // In a transfer, the ownership changes, so the booking record should reflect the new customer
        const latestBooking = await db.booking.findFirst({
            where: { unitId },
            orderBy: { createdAt: "desc" }
        })

        if (latestBooking) {
            await db.booking.update({
                where: { id: latestBooking.id },
                data: {
                    customerName: toCustomer,
                    customerCnic: toCnic,
                    // customerPhone might need to be passed in too, but for now we update name and cnic
                }
            })
        }

        revalidatePath("/transactions/transfers")
        revalidatePath("/inventory")
        if (latestBooking) {
            revalidatePath(`/transactions/bookings/${latestBooking.id}/ledger`)
        }

        return { success: true, transfer }
    } catch (error: any) {
        console.error("Failed to create transfer:", error)
        return { success: false, error: error.message }
    }
}

export async function getTransfers() {
    try {
        const transfers = await db.transferLog.findMany({
            include: {
                unit: {
                    include: {
                        project: true,
                        block: true
                    }
                }
            },
            orderBy: {
                date: "desc"
            }
        })
        return transfers
    } catch (error) {
        console.error("Failed to fetch transfers:", error)
        return []
    }
}

export async function getUnitsForTransfer() {
    try {
        // Only units that are SOLD or BOOKED can be transferred
        const units = await db.inventory.findMany({
            where: {
                status: {
                    in: ["SOLD", "BOOKED"]
                }
            },
            include: {
                project: true,
                block: true,
                bookings: {
                    orderBy: {
                        createdAt: "desc"
                    },
                    take: 1
                }
            }
        })
        return units
    } catch (error) {
        console.error("Failed to fetch units for transfer:", error)
        return []
    }
}
