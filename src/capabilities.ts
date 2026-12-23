// Capability map shared by every Fitrition service.
//
// Answers "what may this signed-in identity do?". The partner app and the
// servers use this one list so they cannot disagree. See
// fitrition-partner-app/lib/doc/identity_and_auth.md and partner_types.md.

// `PartnerGroup` ("fitness_center" | "fitness_professional" | "health_wellness") is
// already exported by planModel; it is reused here.
import type { PartnerGroup } from "./planModel";

export const CAPABILITIES = [
  "plans",
  "members",
  "memberships",
  "attendance",
  "nfcCards",
  "timetable",
  "facilityProfile",
  "affiliation", // a Fitness Pro can work for centers
  "staff", // a center manages its staff records
  "staffLogin",
  "staffAttendance",
  "payroll",
  "clients",
  "appointments",
  "availability",
  "workoutPlans",
  "dietPlans",
  "recipes",
  "progressTracking",
  "followUps",
  "offers",
  "courses",
  "reviews",
  "earnings",
] as const;

export type Capability = (typeof CAPABILITIES)[number];

// ── Partner types ────────────────────────────────────────────────────────────
// The partner app sends the Dart enum name (for example "personalTrainer");
// older data may use other spellings, so names are compared lowercase with
// spaces, dashes and underscores removed.

const normalise = (value: string) => value.toLowerCase().replace(/[\s_-]/g, "");

const CENTER_TYPES = [
  "gym", "crossfitcenter", "yogastudio", "yogacenter", "danceacademy", "dancestudio",
  "zumbastudio", "pilatesstudio", "martialartsacademy", "martialartacademy", "martialarts",
  "boxingacademy", "mmatrainingcenter", "kickboxingcenter", "swimmingpool", "sportsacademy",
  "runningclub", "cyclingclub", "fitnessclub", "functionaltrainingcenter", "calisthenicscenter",
  "calisthenicscentre", "calisthenics", "strengthconditioningcenter",
];

const PRO_TYPES = [
  "personaltrainer", "yogainstructor", "danceinstructor", "zumbainstructor", "pilatesinstructor",
  "swimmingcoach", "runningcoach", "sportscoach", "strengthcoach", "fitnesscoach", "onlinecoach",
];

/** Partner types of the Fitness Center group, in the normalised spelling (see normalisePartnerType). */
export const CENTER_PARTNER_TYPE_KEYS: readonly string[] = CENTER_TYPES;

/** The spelling partner types are compared in: lowercase, with spaces, dashes and underscores removed. */
export const normalisePartnerType = normalise;

const CENTER_SET = new Set(CENTER_TYPES);
const PRO_SET = new Set(PRO_TYPES);

/**
 * Group of a partner type. Anything that is not a known center or Fitness Pro
 * type (nutritionist, physiotherapist, wellness coach, missing, unknown) is
 * Health & Wellness, matching the server default of "nutritionist" for partners
 * with no type set. Health & Wellness is one experience (decision D1).
 */
export function partnerGroupOf(partnerType?: string | null): PartnerGroup {
  const key = partnerType ? normalise(partnerType) : "";
  if (CENTER_SET.has(key)) return "fitness_center";
  if (PRO_SET.has(key)) return "fitness_professional";
  return "health_wellness";
}

const GROUP_CAPABILITIES: Record<PartnerGroup, readonly Capability[]> = {
  fitness_center: [
    "plans", "members", "memberships", "attendance", "nfcCards", "timetable", "facilityProfile",
    "staff", "staffLogin", "staffAttendance", "payroll", "offers", "followUps", "reviews", "earnings",
  ],
  fitness_professional: [
    "plans", "clients", "appointments", "availability", "affiliation", "workoutPlans",
    "progressTracking", "courses", "reviews", "earnings",
  ],
  health_wellness: [
    "plans", "clients", "appointments", "availability", "dietPlans", "recipes",
    "progressTracking", "followUps", "courses", "reviews", "earnings",
  ],
};

export function capabilitiesForPartnerType(partnerType?: string | null): Capability[] {
  return [...GROUP_CAPABILITIES[partnerGroupOf(partnerType)]];
}

// ── Center staff roles ───────────────────────────────────────────────────────
// Named permissions per access role (center_staff.md section 3). The owner is
// the partner identity, not a staff role.

export const STAFF_ROLES = ["front_desk", "trainer", "manager"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_PERMISSIONS = [
  "members.read", // member list and profiles (trainer: assigned members, profile only)
  "members.write",
  "memberships.sell", // sell, renew, freeze
  "attendance.checkin", // check members in and out
  "attendance.mark_own", // own staff check in / out
  "attendance.edit", // corrections and back-dating
  "nfc.manage", // issue and block NFC cards
  "own_records.read", // own attendance, leave and salary slips
  "staff.manage", // create, disable, reset staff accounts
  "devices.approve",
  "staff_records.read", // other staff, attendance (owner allows)
  "payroll.read", // owner allows
  "finance.read", // owner allows
  "center.settings", // owner allows
] as const;

export type StaffPermission = (typeof STAFF_PERMISSIONS)[number];

const STAFF_ROLE_BASE: Record<StaffRole, readonly StaffPermission[]> = {
  front_desk: [
    "members.read", "members.write", "memberships.sell", "attendance.checkin",
    "attendance.mark_own", "nfc.manage", "own_records.read",
  ],
  // A trainer has no access to member attendance (decision D20) and sees assigned
  // members' profile only; the "assigned members, profile only" limit is applied
  // by the ownership check, not by this list.
  trainer: ["members.read", "attendance.mark_own", "own_records.read"],
  manager: [
    "members.read", "members.write", "memberships.sell", "attendance.checkin",
    "attendance.mark_own", "attendance.edit", "nfc.manage", "own_records.read",
    "staff.manage", "devices.approve",
  ],
};

/** Extra permissions the owner may grant to managers. */
export const MANAGER_OPTIONAL_PERMISSIONS: readonly StaffPermission[] = [
  "staff_records.read", "payroll.read", "finance.read", "center.settings",
];

export function permissionsForStaffRole(
  role: string | null | undefined,
  grants: readonly StaffPermission[] = []
): StaffPermission[] {
  if (!role || !(STAFF_ROLES as readonly string[]).includes(role)) return [];
  const base = STAFF_ROLE_BASE[role as StaffRole];
  // Only managers can receive the owner-allowed extras.
  const extras = role === "manager" ? grants.filter((g) => MANAGER_OPTIONAL_PERMISSIONS.includes(g)) : [];
  return [...new Set([...base, ...extras])];
}

// ── Actors ───────────────────────────────────────────────────────────────────

export type IdentityKind = "user" | "partner" | "staff" | "admin";

export interface Actor {
  kind: IdentityKind;
  accountId: string;
  partnerType?: string | null;
  fitnessCenterId?: string;
  role?: string | null;
  grants?: readonly StaffPermission[];
}

/** Partner capabilities for partners, named staff permissions for staff, nothing for users. */
export function capabilitiesFor(actor: Actor): string[] {
  switch (actor.kind) {
    case "partner":
      return capabilitiesForPartnerType(actor.partnerType);
    case "staff":
      return permissionsForStaffRole(actor.role, actor.grants);
    default:
      return [];
  }
}

export function actorCan(actor: Actor, capability: string): boolean {
  return capabilitiesFor(actor).includes(capability);
}
