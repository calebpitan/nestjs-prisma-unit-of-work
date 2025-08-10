import { Test, TestingModule } from '@nestjs/testing'

import { createMock } from '@golevelup/ts-jest'

import { ContextInterceptor } from './context.interceptor'

describe('ContextInterceptor', () => {
    let interceptor: ContextInterceptor

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [ContextInterceptor],
        })
            .useMocker(createMock)
            .compile()

        interceptor = module.get<ContextInterceptor>(ContextInterceptor)
    })

    it('should be defined', () => {
        expect(interceptor).toBeDefined()
    })
})
