import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'


const prisma = new PrismaClient()

console.log("Seeding with DATABASE_URL:", process.env.DATABASE_URL ? "Set" : "Unset")

async function main() {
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

    console.log({ user })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
