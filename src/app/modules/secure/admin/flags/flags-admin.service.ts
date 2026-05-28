import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env/environment';

export interface FeatureFlagRow {
  id: string;
  key: string;
  description: string;
  enabled: boolean;
  rolloutPercent: number;
  audience: { roles?: string[]; userTypes?: string[]; userIds?: string[] } | null;
  status: 'ACTIVE' | 'ARCHIVED';
  owner: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFlagPayload {
  key: string;
  description: string;
  enabled?: boolean;
  rolloutPercent?: number;
  audience?: FeatureFlagRow['audience'];
  owner?: string;
  expiresAt?: string;
}

export type UpdateFlagPayload = Partial<
  Omit<CreateFlagPayload, 'key'> & { expiresAt: string | null }
>;

@Injectable({ providedIn: 'root' })
export class FlagsAdminService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/admin/flags`;

  list(): Promise<FeatureFlagRow[]> {
    return firstValueFrom(this.http.get<FeatureFlagRow[]>(this.base));
  }

  create(payload: CreateFlagPayload): Promise<FeatureFlagRow> {
    return firstValueFrom(
      this.http.post<FeatureFlagRow>(this.base, payload),
    );
  }

  update(key: string, payload: UpdateFlagPayload): Promise<FeatureFlagRow> {
    return firstValueFrom(
      this.http.patch<FeatureFlagRow>(`${this.base}/${key}`, payload),
    );
  }

  archive(key: string): Promise<FeatureFlagRow> {
    return firstValueFrom(
      this.http.delete<FeatureFlagRow>(`${this.base}/${key}`),
    );
  }
}
