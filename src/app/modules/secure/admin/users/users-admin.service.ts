import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env/environment';

export type StaffRole = 'ADMIN' | 'STAFF' | 'VIEWER';

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface StaffUserRow {
  id: string;
  email: string;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
  staffProfile: {
    fullName: string;
    role: StaffRole;
    department: string | null;
    employeeNumber: string | null;
  } | null;
}

export interface InviteUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  role: StaffRole;
  department?: string;
  employeeNumber?: string;
}

@Injectable({ providedIn: 'root' })
export class UsersAdminService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/users`;

  list(query?: { role?: StaffRole; search?: string }): Promise<StaffUserRow[]> {
    const params: Record<string, string> = {};
    if (query?.role) params['role'] = query.role;
    if (query?.search) params['search'] = query.search;
    return firstValueFrom(this.http.get<StaffUserRow[]>(this.base, { params }));
  }

  /**
   * Send a staff invite. Backend creates the user in PENDING status and emails
   * them a single-use link to set their own password — the password is never
   * set or known by the inviter.
   */
  invite(payload: InviteUserPayload): Promise<StaffUserRow & { inviteUrl: string }> {
    return firstValueFrom(
      this.http.post<StaffUserRow & { inviteUrl: string }>(
        `${this.base}/invite`,
        payload,
      ),
    );
  }

  deactivate(id: string): Promise<StaffUserRow> {
    return firstValueFrom(
      this.http.patch<StaffUserRow>(`${this.base}/${id}/deactivate`, {}),
    );
  }

  reactivate(id: string): Promise<StaffUserRow> {
    return firstValueFrom(
      this.http.patch<StaffUserRow>(`${this.base}/${id}/reactivate`, {}),
    );
  }
}
