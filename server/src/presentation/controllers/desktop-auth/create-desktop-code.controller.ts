import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ICreateDesktopCodeRequestDTO } from '../../../application/dtos/desktop-auth/request/create-desktop-code.request.dto';
import type { ICreateDesktopCodeResponseDTO } from '../../../application/dtos/desktop-auth/response/create-desktop-code.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class CreateDesktopAuthCodeController extends BaseController {
  constructor(
    @inject(DI_TOKENS.CreateDesktopAuthCodeUseCase)
    private readonly _createDesktopAuthCodeUseCase: IUseCase<
      ICreateDesktopCodeRequestDTO,
      ICreateDesktopCodeResponseDTO
    >,
  ) {
    super();
  }

  protected async executeImpl(req: Request, res: Response): Promise<void> {
    const authUser = this.getAuthenticatedUser(res);

    const { state, codeChallenge } = this.getBody<Omit<ICreateDesktopCodeRequestDTO, 'userId'>>(req);

    this.sendResponse(
      res,
      await this._createDesktopAuthCodeUseCase.execute({ userId: authUser.sub, state, codeChallenge }),
    );
  }
}
