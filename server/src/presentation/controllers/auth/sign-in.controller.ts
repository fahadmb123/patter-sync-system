import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ISignInRequestDTO } from '../../../application/dtos/auth/request/sign-in.request.dto';
import type { ISignInResult } from '../../../application/dtos/auth/response/sign-in.response.dto';
import {
  AUTH_COOKIE_NAME,
  buildAuthCookieOptions,
} from '../../../shared/constants/cookies/auth-cookie.constants';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class SignInController extends BaseController {
  constructor(
    @inject(DI_TOKENS.SignInUseCase)
    private readonly signInUseCase: IUseCase<ISignInRequestDTO, ISignInResult>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const { email, password } = this.getBody<ISignInRequestDTO>(req);

    const { token, response } = await this.signInUseCase.execute({ email, password });

    this.setCookie(res, AUTH_COOKIE_NAME, token, buildAuthCookieOptions());

    this.sendResponse(res, response);
  }
}
