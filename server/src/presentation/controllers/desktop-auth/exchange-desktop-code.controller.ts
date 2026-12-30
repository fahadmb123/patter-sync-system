import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IExchangeDesktopCodeRequestDTO } from '../../../application/dtos/desktop-auth/request/exchange-desktop-code.request.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../../../application/dtos/desktop-auth/response/exchange-desktop-code.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class ExchangeDesktopAuthCodeController extends BaseController {
  constructor(
    @inject(DI_TOKENS.ExchangeDesktopAuthCodeUseCase)
    private readonly _exchangeDesktopAuthCodeUseCase: IUseCase<
      IExchangeDesktopCodeRequestDTO,
      IExchangeDesktopCodeResponseDTO
    >,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { code, state, codeVerifier } = this.getBody<IExchangeDesktopCodeRequestDTO>(req);

    this.sendResponse(res, await this._exchangeDesktopAuthCodeUseCase.execute({ code, state, codeVerifier }));
  }
}
