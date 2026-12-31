import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IVerifyEmailRequestDTO } from '../../../application/dtos/auth/request/verify-email.request.dto';
import type { IVerifyEmailResponseDTO } from '../../../application/dtos/auth/response/verify-email.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class VerifyEmailController extends BaseController {
  constructor(
    @inject(DI_TOKENS.VerifyEmailUseCase)
    private readonly _verifyEmailUseCase: IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { token } = this.getBody<IVerifyEmailRequestDTO>(req);

    this.sendResponse(res, await this._verifyEmailUseCase.execute({ token }));
  }
}
