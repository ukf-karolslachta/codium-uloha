import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSidenavModule } from '@angular/material/sidenav';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import {
  LucideChevronDown,
  LucideChevronRight,
  LucideCircleDot,
  LucideListFilter,
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucideRefreshCw,
  LucideSparkles,
  LucideTrash2,
  LucideTrophy,
} from '@lucide/angular';
import { HighlightOddDirective } from '../shared/directives/highlight-odd.directive';
import { OfferFacadeService } from '../../service/offer-facade.service';

type AppLanguage = 'sk' | 'en';

@Component({
  selector: 'app-main-page',
  imports: [
    HighlightOddDirective,
    LucideChevronDown,
    LucideChevronRight,
    LucideCircleDot,
    LucideListFilter,
    LucidePanelLeftClose,
    LucidePanelLeftOpen,
    LucideRefreshCw,
    LucideSparkles,
    LucideTrash2,
    LucideTrophy,
    MatButtonModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatSidenavModule,
    TranslatePipe,
  ],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainPageComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  protected readonly offerFacade = inject(OfferFacadeService);
  protected readonly languages: Array<{ key: AppLanguage; label: string; flag: string }> = [
    { key: 'sk', label: 'SK', flag: '🇸🇰' },
    { key: 'en', label: 'EN', flag: '🇬🇧' },
  ];
  protected readonly currentLanguage = signal<AppLanguage>(this.getInitialLanguage());

  constructor() {
    this.translate.use(this.currentLanguage());
  }

  ngOnInit(): void {
    this.offerFacade.loadOffersIfNeeded();
  }

  protected selectLanguage(language: AppLanguage): void {
    this.currentLanguage.set(language);
    this.translate.use(language);
    localStorage.setItem('appLanguage', language);
  }

  protected isLanguageActive(language: AppLanguage): boolean {
    return this.currentLanguage() === language;
  }

  private getInitialLanguage(): AppLanguage {
    const storedLanguage = localStorage.getItem('appLanguage');

    return storedLanguage === 'en' || storedLanguage === 'sk' ? storedLanguage : 'sk';
  }
}
