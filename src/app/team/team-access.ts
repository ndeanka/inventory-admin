import { MembershipRole } from '../organizations/organization.model';

const TEAM_MANAGER_ROLES: readonly MembershipRole[] = ['OWNER', 'MANAGER'];

export function canManageTeam(role: MembershipRole | undefined): boolean {
  return role !== undefined && TEAM_MANAGER_ROLES.includes(role);
}
