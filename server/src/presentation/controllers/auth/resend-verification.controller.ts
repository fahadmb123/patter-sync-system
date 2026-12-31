import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IResendVerificationRequestDTO } from '../../../application/dtos/auth/request/resend-verification.request.dto';
import type { IResendVerificationResponseDTO } from '../../../application/dtos/auth/response/resend-verification.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class ResendVerificationController extends BaseController {
  constructor(
    @inject(DI_TOKENS.ResendVerificationEmailUseCase)
    private readonly _resendVerificationEmailUseCase: IUseCase<
      IResendVerificationRequestDTO,
      IResendVerificationResponseDTO
    >,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { email } = this.getBody<IResendVerificationRequestDTO>(req);

    this.sendResponse(res, await this._resendVerificationEmailUseCase.execute({ email }));
  }
}
