import type { Observable } from 'rxjs';
import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';
import type { PublishGameplayRulesCommand } from '../commands/publish-gameplay-rules.command';

export interface GameplayRulesRepositoryPort {
  read(): Observable<PublishedGameplayRules>;
  publish(command: PublishGameplayRulesCommand): Observable<PublishedGameplayRules>;
}
