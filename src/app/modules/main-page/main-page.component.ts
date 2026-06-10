import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  LucideChevronDown,
  LucideChevronUp,
  LucideRefreshCw,
  LucideSparkles,
  LucideTrash2,
  LucideTrophy,
} from '@lucide/angular';
import { HighlightOddDirective } from '../shared/directives/highlight-odd.directive';
import { OfferFacadeService } from '../../service/offer-facade.service';

@Component({
  selector: 'app-main-page',
  imports: [
    HighlightOddDirective,
    LucideChevronDown,
    LucideChevronUp,
    LucideRefreshCw,
    LucideSparkles,
    LucideTrash2,
    LucideTrophy,
  ],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainPageComponent {
  protected readonly offerFacade = inject(OfferFacadeService);
}
