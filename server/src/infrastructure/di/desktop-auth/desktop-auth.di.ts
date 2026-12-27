import type { DependencyContainer } from 'tsyringe';
import type { ICreateDesktopCodeRequestDTO } from '../../../application/dtos/desktop-auth/request/create-desktop-code.request.dto';
import type { IExchangeDesktopCodeRequestDTO } from '../../../application/dtos/desktop-auth/request/exchange-desktop-code.request.dto';
import type { ICreateDesktopCodeResponseDTO } from '../../../application/dtos/desktop-auth/response/create-desktop-code.response.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../../../application/dtos/desktop-auth/response/exchange-desktop-code.response.dto';
import { CreateDesktopAuthCodeUseCase } from '../../../application/use-cases/desktop-auth/create-desktop-code.use-case';
import { ExchangeDesktopAuthCodeUseCase } from '../../../application/use-cases/desktop-auth/exchange-desktop-code.use-case';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import { CreateDesktopAuthCodeController } from '../../../presentation/controllers/desktop-auth/create-desktop-code.controller';
import { ExchangeDesktopAuthCodeController } from '../../../presentation/controllers/desktop-auth/exchange-desktop-code.controller';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { DesktopAuthCodeDbRepository } from '../../database/repositories/desktop-auth-code-db.repository';
import { authContainer } from '../auth/auth.di';

export function createDesktopAuthChildContainer(
  parent: DependencyContainer = authContainer,
): DependencyContainer {
  const desktopAuthChild = parent.createChildContainer();

  desktopAuthChild.registerSingleton<IDesktopAuthCodeRepository>(
    DI_TOKENS.DesktopAuthCodeRepository,
    DesktopAuthCodeDbRepository,
  );

  desktopAuthChild.registerSingleton<
    IUseCase<ICreateDesktopCodeRequestDTO, ICreateDesktopCodeResponseDTO>
  >(DI_TOKENS.CreateDesktopAuthCodeUseCase, CreateDesktopAuthCodeUseCase);

  desktopAuthChild.registerSingleton<
    IUseCase<IExchangeDesktopCodeRequestDTO, IExchangeDesktopCodeResponseDTO>
  >(DI_TOKENS.ExchangeDesktopAuthCodeUseCase, ExchangeDesktopAuthCodeUseCase);

  desktopAuthChild.registerSingleton<CreateDesktopAuthCodeController>(
    DI_TOKENS.CreateDesktopAuthCodeController,
    CreateDesktopAuthCodeController,
  );

  desktopAuthChild.registerSingleton<ExchangeDesktopAuthCodeController>(
    DI_TOKENS.ExchangeDesktopAuthCodeController,
    ExchangeDesktopAuthCodeController,
  );

  return desktopAuthChild;
}

export const desktopAuthContainer: DependencyContainer = createDesktopAuthChildContainer();
