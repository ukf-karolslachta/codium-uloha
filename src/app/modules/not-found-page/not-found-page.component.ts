import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './not-found-page.component.html',
  styleUrl: './not-found-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private redirectTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private countdownIntervalId: ReturnType<typeof setInterval> | null = null;

  protected readonly secondsUntilRedirect = signal(5);

  ngOnInit(): void {
    this.countdownIntervalId = setInterval(() => {
      this.secondsUntilRedirect.update((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    this.redirectTimeoutId = setTimeout(() => {
      void this.router.navigate(['/offer']);
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.redirectTimeoutId) {
      clearTimeout(this.redirectTimeoutId);
    }

    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
    }
  }
}
