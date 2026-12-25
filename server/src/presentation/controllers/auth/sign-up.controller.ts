import type { Request, Response } from 'express';
import type { ISignUpRequestDTO } from '../../../application/dtos/auth/request/sign-up.request.dto';
import type { ISignUpResponseDTO } from '../../../application/dtos/auth/response/sign-up.response.dto';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { sendApiResponse } from '../../responses/api-response';

export class SignUpController {
  constructor(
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
