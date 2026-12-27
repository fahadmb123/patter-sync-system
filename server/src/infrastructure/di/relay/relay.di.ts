import type { DependencyContainer } from 'tsyringe';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { RelaySocketGateway } from '../../socket/relay.socket';
import { parentContainer } from '../container';

export function createRelayChildContainer(parent: DependencyContainer = parentContainer): DependencyContainer {
  const relayChild = parent.createChildContainer();

  relayChild.registerSingleton<RelaySocketGateway>(DI_TOKENS.RelaySocketGateway, RelaySocketGateway);

  return relayChild;
}

export const relayContainer: DependencyContainer = createRelayChildContainer();
