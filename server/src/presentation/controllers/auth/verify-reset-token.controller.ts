import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IVerifyResetTokenRequestDTO } from '../../../application/dtos/auth/request/verify-reset-token.request.dto';
import type { IVerifyResetTokenResponseDTO } from '../../../application/dtos/auth/response/verify-reset-token.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class VerifyResetTokenController extends BaseController {
  constructor(
    @inject(DI_TOKENS.VerifyResetTokenUseCase)
    private readonly _verifyResetTokenUseCase: IUseCase<IVerifyResetTokenRequestDTO, IVerifyResetTokenResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { token } = this.getValidatedQuery<IVerifyResetTokenRequestDTO>(req, res);

    this.sendResponse(res, await this._verifyResetTokenUseCase.execute({ token }));
  }
}
