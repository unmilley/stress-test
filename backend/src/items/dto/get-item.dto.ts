import { Type } from 'class-transformer'
import { IsNumber, IsOptional } from 'class-validator'

export class GetItemDto {
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	limit?: string

	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	offset?: string

	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	id?: string
}
