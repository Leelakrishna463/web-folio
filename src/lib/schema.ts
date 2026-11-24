// The shape of every API resource. The same schemas validate the local JSON and a real API's responses, so a
// malformed or partial response fails the build instead of shipping an empty page.
import { z } from 'astro/zod';

const text = z.string().min(1);
/** a skill's level, or the "[level]" placeholder until Lee fills it in (lib/level.ts) */
const load = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal('[level]')]);

export const profileSchema = z.object({
  name: text,
  fullName: text,
  role: text,
  headline: text,
  summary: text,
  location: text,
  city: text,
  workMode: text,
  years: text,
  timezone: text,
  status: z.object({ active: z.boolean(), text }),
  coreStack: z.array(text).min(1),
  email: text,
  /** profiles beside the email, one chip each on the NIC; url is plain text so a [bracketed] placeholder builds */
  links: z.array(z.object({ name: text, url: text })).max(3),
  resumeUrl: text,
  replyTime: text,
});

// the drawings place these by name (about.astro), so only these exist
export const ABOUT_PINS = ['python', 'postgresql', 'apis', 'email', 'resume', 'years', 'timezone'] as const;

export const aboutSchema = z.object({
  /** the About page's own intro: its greeting heading, paragraph and up to four short points, separate from the Overview's */
  intro: z.object({ heading: text, lede: text, points: z.array(text).min(1).max(4) }),
  pins: z.array(z.object({
    id: z.enum(ABOUT_PINS),
    label: text,
    /** the pin's name in its own case for the details ("Résumé", "APIs"); label is the lettering on the chip */
    name: text.optional(),
    type: z.enum(['I/O', 'Output', 'Clock']),
    lines: z.array(text).min(1),
    action: z.object({ text, href: text }).optional(),
  })).min(1),
});

const skillChip = z.object({ name: text, load, note: text.optional() });
export const skillsSchema = z.object({
  strongest: z.array(text),
  /** what is being learned now (not drawn: every chip site holds a skill) */
  next: text.optional(),
  loadLegend: z.object({ '1': text, '2': text, '3': text }),
  modules: z.array(z.object({
    id: z.enum(['A1', 'A2', 'B1', 'B2']),
    group: text,
    short: text,
    /** one chip per skill, in the order drawn; a stick has seven sites */
    chips: z.array(skillChip).min(1).max(7),
  })).length(4),
});

export const experienceSchema = z.object({
  roles: z.array(z.object({
    id: text,
    kind: z.enum(['NAND', 'CTRL']),
    company: text,
    title: text,
    from: text,
    to: text.nullable(),
    /** the headline result, on the drive's chip */
    impact: text,
    /** every result, for the details; numbers marked **like this** are picked out */
    highlights: z.array(text).default([]),
  })).length(3).refine(
    (roles) => roles.every((r, i) => (i === roles.length - 1) === (r.to === null && r.kind === 'CTRL')),
    'the drive draws three roles, oldest first: two finished (kind NAND) and the current one last (to: null, kind CTRL)',
  ),
});

export const projectsSchema = z.object({
  projects: z.array(z.object({
    id: text,
    name: text,
    stack: z.array(text).min(1),
    problem: text,
    fix: text,
    result: text,
    /** the project's code on GitHub; plain text so a [bracketed] placeholder builds (no link is drawn for it) */
    repo: text.optional(),
  })).length(3),
});

export const schemas = {
  profile: profileSchema,
  about: aboutSchema,
  skills: skillsSchema,
  experience: experienceSchema,
  projects: projectsSchema,
};

export type Resource = keyof typeof schemas;
export type ResourceMap = { [R in Resource]: z.infer<(typeof schemas)[R]> };
export type Profile = ResourceMap['profile'];
export type About = ResourceMap['about'];
export type Skills = ResourceMap['skills'];
export type SkillChip = z.infer<typeof skillChip>;
export type Experience = ResourceMap['experience'];
export type Role = Experience['roles'][number];
export type Projects = ResourceMap['projects'];
export type Project = Projects['projects'][number];
