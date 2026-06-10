import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OfferResponseDto } from '../dto/offer.dto';

const OFFER_URL = 'https://static.doxxbet.sk/offer/list.json';

@Injectable({ providedIn: 'root' })
export class OfferApiService {
  private readonly http = inject(HttpClient);

  getOffer(): Observable<OfferResponseDto> {
    return this.http.get<OfferResponseDto>(OFFER_URL);
  }
}
