import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IResetPasswordRequestDTO } from '../../../application/dtos/auth/request/reset-password.request.dto';
import type { IResetPasswordResponseDTO } from '../../../application/dtos/auth/response/reset-password.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class ResetPasswordController extends BaseController {
  constructor(
    @inject(DI_TOKENS.ResetPasswordUseCase)
    private readonly _resetPasswordUseCase: IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { token, password, confirmPassword } = this.getBody<IResetPasswordRequestDTO>(req);

    this.sendResponse(res, await this._resetPasswordUseCase.execute({ token, password, confirmPassword }));
  }
}
