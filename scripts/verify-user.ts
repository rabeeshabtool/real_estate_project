
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const email = 'admin@kingbuilders.com'
    const password = 'adminpassword123'

    console.log(`Checking user: ${email}`)

    const user = await prisma.user.findUnique({
        where: { email },
    })

    if (!user) {
        console.log('User NOT found in database.')
    } else {
        console.log('User FOUND:', user)
        if (user.password) {
            const isValid = await bcrypt.compare(password, user.password)
            console.log(`Password 'adminpassword123' valid? ${isValid}`)
        } else {
            console.log('User has NO password set.')
        }
    }
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
