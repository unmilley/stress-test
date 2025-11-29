import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, Res, ValidationPipe } from '@nestjs/common'
import type { Cache } from 'cache-manager'
import { type Response } from 'express'
import type { CreateItemDto, GetItemDto, UpdateItemDto } from './dto'
import { ItemsService } from './items.service'

// @UseInterceptors(CacheInterceptor)
@Controller('items')
export class ItemsController {
	constructor(
		private readonly itemsService: ItemsService,
		@Inject(CACHE_MANAGER) private cache: Cache,
	) {}

	@Post()
	create(@Body() createItemDto: CreateItemDto) {
		return this.itemsService.create(createItemDto)
	}

	@Get()
	async findAll(@Query(new ValidationPipe({ transform: true })) query: GetItemDto, @Res() res: Response) {
		const data = await this.cache.get<string>(`items:get:all:${query.limit}:${query.offset}`)
		if (data) return res.status(200).json(data)

		const newData = await this.itemsService.findAll(query)
		await this.cache.set(`items:get:all:${query.limit}:${query.offset}`, newData, 30000)
		return res.status(200).json(newData)
	}

	@Get(':id')
	async findOne(@Param('id', new ValidationPipe({ transform: true })) { id }: GetItemDto) {
		const value = await this.cache.get<string>(`items:get:${id}`)
		if (value) return value

		const newValue = await this.itemsService.findOne({ id })
		await this.cache.set(`items:get:${id}`, newValue, 30000)
		return newValue
	}

	@Patch(':id')
	update(@Param('id') id: string, @Body() updateItemDto: UpdateItemDto) {
		return this.itemsService.update(+id, updateItemDto)
	}

	@Delete(':id')
	remove(@Param('id') id: string) {
		return this.itemsService.remove(+id)
	}
}
