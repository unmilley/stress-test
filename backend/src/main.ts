import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app/app.module'

import kill from 'kill-port'

const main = async () => {
	const app = await NestFactory.create(AppModule)
	app.enableCors()

	const configService: ConfigService = app.get(ConfigService)

	const PORT = configService.get<number>('API_PORT') ?? 4000

	try {
		await app.listen(PORT)
		Logger.log(`${await app.getUrl()}/`, 'Application is running on:')
	} catch (error: any) {
		await app.close()
		if (error.message.includes(PORT)) {
			const killed = await kill(PORT, 'tcp')
			console.log('killed: ', killed)
		}

		process.exit(1)
	}
}

main()
