import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IForgotPasswordRequestDTO } from '../../../application/dtos/auth/request/forgot-password.request.dto';
import type { IForgotPasswordResponseDTO } from '../../../application/dtos/auth/response/forgot-password.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class ForgotPasswordController extends BaseController {
  constructor(
    @inject(DI_TOKENS.ForgotPasswordUseCase)
    private readonly _forgotPasswordUseCase: IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { email } = this.getBody<IForgotPasswordRequestDTO>(req);

    this.sendResponse(res, await this._forgotPasswordUseCase.execute({ email }));
  }
}
