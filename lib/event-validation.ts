import { EventStatus } from '@prisma/client';
import { z } from 'zod';
import { isValidTimeZone } from './timezone';

const dateField = z.string().datetime({ offset: true }).transform((value) => new Date(value));
const eventFields = {
  title: z.string().trim().min(1).max(200),
  description: z.string().max(10000).optional(),
  location: z.string().max(500).optional(),
  startDate: dateField,
  endDate: dateField.nullable().optional(),
  timeZone: z.string().max(100).refine(isValidTimeZone, 'Invalid timezone').default('UTC'),
  maxAttendees: z.number().int().positive().optional(),
  isPublic: z.boolean(),
};

export const createEventSchema = z.object({
  ...eventFields,
  status: z.nativeEnum(EventStatus).default(EventStatus.DRAFT),
}).refine((data) => !data.endDate || data.endDate >= data.startDate, {
  message: 'End date must be on or after the start date',
  path: ['endDate'],
}).refine((data) => data.status === EventStatus.DRAFT || data.status === EventStatus.PUBLISHED, {
  message: 'New events must be Draft or Published',
  path: ['status'],
});

export const updateEventSchema = z.object({
  title: eventFields.title.optional(),
  description: z.string().max(10000).nullable().optional(),
  location: z.string().max(500).nullable().optional(),
  startDate: dateField.optional(),
  endDate: eventFields.endDate,
  timeZone: eventFields.timeZone.optional(),
  maxAttendees: z.number().int().positive().nullable().optional(),
  isPublic: z.boolean().optional(),
  status: z.nativeEnum(EventStatus).optional(),
}).refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
  message: 'End date must be on or after the start date',
  path: ['endDate'],
});

const transitions: Record<EventStatus, EventStatus[]> = {
  DRAFT: [EventStatus.DRAFT, EventStatus.PUBLISHED, EventStatus.CANCELLED],
  PUBLISHED: [EventStatus.PUBLISHED, EventStatus.CANCELLED, EventStatus.COMPLETED],
  CANCELLED: [EventStatus.CANCELLED],
  COMPLETED: [EventStatus.COMPLETED],
};

export function canTransitionEvent(from: EventStatus, to: EventStatus) {
  return transitions[from].includes(to);
}
