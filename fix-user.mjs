import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function fixUser() {
    try {
        const email = 'admin@kingsbuilders.com'
        const password = 'adminpassword123'
        const hashedPassword = await hash(password, 12)

        const user = await prisma.user.upsert({
            where: { email },
            update: {},
            create: {
                email,
                name: 'Super Admin',
                password: hashedPassword,
                role: 'SUPER_ADMIN',
            },
        })

        console.log('✅ User created/updated successfully:', user.email)
    } catch (error) {
        console.error('❌ Error:', error)
    } finally {
        await prisma.$disconnect()
    }
}

fixUser()
