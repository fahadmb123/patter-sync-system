import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ISignUpRequestDTO } from '../../../application/dtos/auth/request/sign-up.request.dto';
import type { ISignUpResponseDTO } from '../../../application/dtos/auth/response/sign-up.response.dto';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { sendApiResponse } from '../../responses/api-response';

@injectable()
export class SignUpController {
  constructor(
    @inject(DI_TOKENS.SignUpUseCase)
    private readonly signUpUseCase: IUseCase<ISignUpRequestDTO, ISignUpResponseDTO>,
  ) {}

  public handle = async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as ISignUpRequestDTO;
    const response = await this.signUpUseCase.execute({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
    });

    sendApiResponse(res, response);
  };
}
