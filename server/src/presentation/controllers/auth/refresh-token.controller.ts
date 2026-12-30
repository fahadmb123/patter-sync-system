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
    private readonly _refreshTokenUseCase: IUseCase<IRefreshTokenRequestDTO, IRefreshTokenResult>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const cookieToken = this.getCookie(req, AUTH_REFRESH_COOKIE_NAME);

    const bodyToken = typeof (req.body as { refreshToken?: unknown } | undefined)?.refreshToken === 'string'
      ? (req.body as { refreshToken: string }).refreshToken.trim()
      : undefined;

    const clientType = req.headers['x-client-type'];

    const isTokenClient = clientType === 'desktop' || clientType === 'mobile' || (!cookieToken && Boolean(bodyToken));

    const refreshToken = (isTokenClient ? bodyToken ?? cookieToken : cookieToken ?? bodyToken) ?? '';

    try {
      const result = await this._refreshTokenUseCase.execute({ refreshToken });

      if (!isTokenClient) {
        this.setAuthCookies(res, result.accessToken, result.refreshToken);

        this.sendResponse(res, result.response);
        return;
      }

      this.sendResponse(res, {
        ...result.response,
        data: {
          ...result.response.data,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      if (!isTokenClient) this.clearAuthCookies(res);

      throw error;
    }
  }
}
