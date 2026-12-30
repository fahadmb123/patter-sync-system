import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ISignUpRequestDTO } from '../../../application/dtos/auth/request/sign-up.request.dto';
import type { ISignUpResponseDTO } from '../../../application/dtos/auth/response/sign-up.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class SignUpController extends BaseController {
  constructor(@inject(DI_TOKENS.SignUpUseCase) private readonly _signUpUseCase: IUseCase<ISignUpRequestDTO, ISignUpResponseDTO>) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { fullName, email, password } = this.getBody<ISignUpRequestDTO>(req);

    this.sendResponse(res, await this._signUpUseCase.execute({ fullName, email, password }));
  }
}
