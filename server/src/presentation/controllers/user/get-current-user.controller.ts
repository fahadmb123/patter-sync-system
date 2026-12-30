import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { IGetCurrentUserRequestDTO } from '../../../application/dtos/user/request/get-current-user.request.dto';
import type { ICurrentUserResponseDTO } from '../../../application/dtos/user/response/current-user.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { BaseController } from '../base.controller';

@injectable()
export class GetCurrentUserController extends BaseController {
  constructor(
    @inject(DI_TOKENS.GetCurrentUserUseCase)
    private readonly _getCurrentUserUseCase: IUseCase<IGetCurrentUserRequestDTO, ICurrentUserResponseDTO>,
  ) {
    super();
  }

  protected async executeImpl(_req: Request, res: Response): Promise<void> {
    const authUser = this.getAuthenticatedUser(res);

    this.sendResponse(res, await this._getCurrentUserUseCase.execute({ userId: authUser.sub }));
  }
}
