import { fakerRU as faker } from '@faker-js/faker'
import { PrismaClient } from 'prisma/generated/prisma/client'

const prisma = new PrismaClient()

async function main() {
	await prisma.item.deleteMany()

	await prisma.item.createMany({
		data: Array.from({ length: 5e4 }).map(() => ({
			name: faker.book.title(),
		})),
	})
}

main()
	.then(() => {
		console.log('Prisma: seed ok')
	})
	.catch((e) => {
		console.error(e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
