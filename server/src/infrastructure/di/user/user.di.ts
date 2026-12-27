import type { DependencyContainer } from 'tsyringe';
import type { IGetCurrentUserRequestDTO } from '../../../application/dtos/user/request/get-current-user.request.dto';
import type { ICurrentUserResponseDTO } from '../../../application/dtos/user/response/current-user.response.dto';
import { GetCurrentUserUseCase } from '../../../application/use-cases/user/get-current-user.use-case';
import { GetCurrentUserController } from '../../../presentation/controllers/user/get-current-user.controller';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { authContainer } from '../auth/auth.di';

export function createUserChildContainer(
  parent: DependencyContainer = authContainer,
): DependencyContainer {
  const userChild = parent.createChildContainer();

  userChild.registerSingleton<IUseCase<IGetCurrentUserRequestDTO, ICurrentUserResponseDTO>>(
    DI_TOKENS.GetCurrentUserUseCase,
    GetCurrentUserUseCase,
  );

  userChild.registerSingleton<GetCurrentUserController>(
    DI_TOKENS.GetCurrentUserController,
    GetCurrentUserController,
  );

  return userChild;
}

export const userContainer: DependencyContainer = createUserChildContainer();
