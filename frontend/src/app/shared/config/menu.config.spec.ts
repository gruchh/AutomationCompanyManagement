import type { User } from '../../core/models/user';
import { getVisibleMenuItems } from './menu.config';

describe('getVisibleMenuItems', () => {
  const regularUser: User = { name: 'Regular user' };

  it('hides administration from users without the ADMIN role', () => {
    const labels = getVisibleMenuItems(regularUser).map((item) => item.label);

    expect(labels).not.toContain('ADMINISTRACJA');
  });

  it('shows administration to users with the ADMIN realm role', () => {
    const labels = getVisibleMenuItems({ ...regularUser, realmRoles: ['ADMIN'] }).map(
      (item) => item.label,
    );

    expect(labels).toContain('ADMINISTRACJA');
  });

  it('shows administration to users with the ADMIN client role', () => {
    const labels = getVisibleMenuItems({
      ...regularUser,
      resourceRoles: [{ clientId: 'frontend', roles: ['ADMIN'] }],
    }).map((item) => item.label);

    expect(labels).toContain('ADMINISTRACJA');
  });
});
