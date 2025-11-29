import { IsNotEmpty, IsString, MinLength } from 'class-validator'

export class CreateItemDto {
	@IsNotEmpty()
	@IsString()
	@MinLength(1, { message: 'Title has to be at min $value char' })
	name: string
}
