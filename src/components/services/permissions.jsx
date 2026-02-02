/**
 * Rollen & Berechtigungen Service für HausmeisterPro
 */

import { supabase } from './supabase';

const ROLE_PERMISSIONS = {
  owner: {
    buildings: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete', 'assign'],
    time_tracking: ['create', 'read', 'update', 'delete'],
    protocols: ['create', 'read', 'update', 'delete'],
    team: ['invite', 'manage', 'remove'],
    customers: ['invite', 'manage', 'remove'],
    reports: ['view', 'export'],
    settings: ['manage']
  },
  admin: {
    buildings: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete', 'assign'],
    time_tracking: ['create', 'read', 'update', 'delete'],
    protocols: ['create', 'read', 'update', 'delete'],
    team: ['invite', 'manage', 'remove'],
    customers: ['invite', 'manage', 'remove'],
    reports: ['view', 'export'],
    settings: ['manage']
  },
  employee: {
    buildings: ['read'],
    tasks: ['create', 'read', 'update'],
    time_tracking: ['create', 'read', 'update'],
    protocols: ['create', 'read'],
    team: [],
    customers: [],
    reports: ['view'],
    settings: []
  },
  trainee: {
    buildings: ['read'],
    tasks: ['read'],
    time_tracking: ['create', 'read'],
    protocols: ['read'],
    team: [],
    customers: [],
    reports: [],
    settings: []
  },
  partner: {
    buildings: ['read'],
    tasks: ['create', 'read', 'update'],
    time_tracking: ['create', 'read', 'update'],
    protocols: ['create', 'read'],
    team: [],
    customers: [],
    reports: ['view'],
    settings: []
  },
  viewer: {
    buildings: ['read'],
    tasks: ['read'],
    time_tracking: ['read'],
    protocols: ['read'],
    team: [],
    customers: [],
    reports: ['view'],
    settings: []
  }
};

/**
 * Prüft ob Benutzer eine spezifische Berechtigung hat
 */
export function hasPermission(role, resource, action) {
  const permissions = ROLE_PERMISSIONS[role] || {};
  const resourcePerms = permissions[resource] || [];
  return resourcePerms.includes(action);
}

/**
 * Prüft mehrere Berechtigungen (AND-Logik)
 */
export function hasAllPermissions(role, checks) {
  return checks.every(({ resource, action }) => 
    hasPermission(role, resource, action)
  );
}

/**
 * Prüft mehrere Berechtigungen (OR-Logik)
 */
export function hasAnyPermission(role, checks) {
  return checks.some(({ resource, action }) => 
    hasPermission(role, resource, action)
  );
}

/**
 * Holt alle Berechtigungen für eine Rolle
 */
export function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || {};
}

/**
 * Rollen-Labels für UI
 */
export function getRoleLabel(role) {
  const labels = {
    owner: 'Inhaber',
    admin: 'Admin',
    employee: 'Mitarbeiter',
    trainee: 'Azubi',
    partner: 'Partner',
    viewer: 'Betrachter'
  };
  return labels[role] || role;
}

/**
 * Prüft ob Benutzer Team einladen kann
 */
export function canInviteTeam(role) {
  return hasPermission(role, 'team', 'invite');
}

/**
 * Prüft ob Benutzer Kunden einladen kann
 */
export function canInviteCustomers(role) {
  return hasPermission(role, 'customers', 'invite');
}

/**
 * Prüft ob Benutzer Gebäude erstellen kann
 */
export function canCreateBuildings(role) {
  return hasPermission(role, 'buildings', 'create');
}

/**
 * Prüft ob Benutzer Einstellungen verwalten kann
 */
export function canManageSettings(role) {
  return hasPermission(role, 'settings', 'manage');
}

/**
 * Verfügbare Rollen für Einladungen je nach Rolle
 */
export function getAvailableRoles(senderRole) {
  const roleHierarchy = {
    owner: ['owner', 'admin', 'employee', 'trainee', 'partner'],
    admin: ['employee', 'trainee', 'partner'],
    employee: [],
    trainee: [],
    partner: [],
    viewer: []
  };

  return roleHierarchy[senderRole] || [];
}

/**
 * Maximale Anzahl von Team-Mitgliedern nach Tier
 */
export function getTeamMemberLimit(tier) {
  const limits = {
    free: 0,
    starter: 2,
    pro: 10,
    enterprise: -1
  };
  return limits[tier] || 0;
}

/**
 * Maximale Anzahl von Kunden nach Tier
 */
export function getCustomerLimit(tier) {
  const limits = {
    free: 3,
    starter: 10,
    pro: 50,
    enterprise: -1
  };
  return limits[tier] || 3;
}

export default {
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  getPermissions,
  getRoleLabel,
  canInviteTeam,
  canInviteCustomers,
  canCreateBuildings,
  canManageSettings,
  getAvailableRoles,
  getTeamMemberLimit,
  getCustomerLimit
};