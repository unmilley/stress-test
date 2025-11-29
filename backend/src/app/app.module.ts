import { ItemsModule } from '@items/items.module'
import { CacheModule } from '@nestjs/cache-manager'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { PrismaModule } from '@prisma/prisma.module'
import { AppController } from './app.controller'

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		CacheModule.register({
			ttl: 30000, // (30 seconds)
			isGlobal: true,
		}),
		PrismaModule,
		ItemsModule,
	],
	controllers: [AppController],
})
export class AppModule {}
