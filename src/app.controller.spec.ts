/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing'

import { createMock } from '@golevelup/ts-jest'

import { AppController } from './app.controller'
import { AppService } from './app.service'

describe('AppController', () => {
    let appController: AppController
    let appService: AppService

    beforeEach(async () => {
        const app: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
        })
            .useMocker(createMock)
            .compile()

        appController = app.get<AppController>(AppController)
        appService = app.get<AppService>(AppService)
    })

    describe('root', () => {
        it('should return "Hello World!"', () => {
            appController.getHello()
            expect(appService.getHello).toHaveBeenCalledTimes(1)
        })
    })
})
