import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ILogoutRequestDTO } from '../../../application/dtos/auth/request/logout.request.dto';
import type { ILogoutResponseDTO } from '../../../application/dtos/auth/response/logout.response.dto';
import { AUTH_REFRESH_COOKIE_NAME } from '../../../shared/constants/cookies/auth-cookie.constants';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class LogoutController extends BaseController {
  constructor(
    @inject(DI_TOKENS.LogoutUseCase)
    private readonly _logoutUseCase: IUseCase<ILogoutRequestDTO, ILogoutResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const cookieToken = this.getCookie(req, AUTH_REFRESH_COOKIE_NAME);

    const bodyToken = typeof (req.body as { refreshToken?: unknown } | undefined)?.refreshToken === 'string'
      ? (req.body as { refreshToken: string }).refreshToken.trim()
      : undefined;

    const clientType = req.headers['x-client-type'];

    const isTokenClient = clientType === 'desktop' || clientType === 'mobile';

    const refreshToken = isTokenClient ? bodyToken ?? cookieToken : cookieToken ?? bodyToken;

    const response = await this._logoutUseCase.execute({ refreshToken });

    if (!isTokenClient) {
      this.clearAuthCookies(res);
    }

    this.sendResponse(res, response);
  }
}
