import { Injectable } from '@nestjs/common'
import { PrismaService } from '@prisma/prisma.service'
import type { GetItemDto } from './dto'
import { CreateItemDto } from './dto/create-item.dto'
import { UpdateItemDto } from './dto/update-item.dto'

@Injectable()
export class ItemsService {
	constructor(private readonly prisma: PrismaService) {}
	async create(createItemDto: CreateItemDto) {
		return await this.prisma.item.create({ data: { name: createItemDto.name } })
	}

	async findAll(dto: GetItemDto) {
		const { limit = 10, offset = 0 } = dto

		const items = await this.prisma.item.findMany({
			take: +limit,
			skip: +offset,
		})

		return items
	}

	async findOne({ id }: GetItemDto) {
		if (!id) return null
		const item = await this.prisma.item.findFirst({ where: { id: +id } })

		return item
	}

	async update(id: number, updateItemDto: UpdateItemDto) {
		try {
			const item = await this.prisma.item.update({
				where: { id },
				data: { name: updateItemDto.name },
			})
			return item
		} catch (error) {
			return null
		}
	}

	async remove(id: number) {
		try {
			await this.prisma.item.delete({ where: { id } })
			return true
		} catch (error) {
			return false
		}
	}
}
