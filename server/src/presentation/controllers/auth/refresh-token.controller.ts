import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IRefreshTokenRequestDTO } from '../../../application/dtos/auth/request/refresh-token.request.dto';
import type { IRefreshTokenResult } from '../../../application/dtos/auth/response/refresh-token.response.dto';
import { AUTH_REFRESH_COOKIE_NAME } from '../../../shared/constants/cookies/auth-cookie.constants';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class RefreshTokenController extends BaseController {
  constructor(
    @inject(DI_TOKENS.RefreshTokenUseCase)
    private readonly refreshTokenUseCase: IUseCase<IRefreshTokenRequestDTO, IRefreshTokenResult>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const refreshToken = this.getCookie(req, AUTH_REFRESH_COOKIE_NAME) ?? '';

    try {
      const result = await this.refreshTokenUseCase.execute({ refreshToken });

      this.setAuthCookies(res, result.accessToken, result.refreshToken);

      this.sendResponse(res, result.response);
    } catch (error) {
      this.clearAuthCookies(res);

      throw error;
    }
  }
}
