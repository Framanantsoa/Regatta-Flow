import * as yup from 'yup';
import { addDays } from 'date-fns';

const TIMEZONE_OFFSET_REGEX = /^[+-](?:0\d|1[0-4]):[0-5]\d$/;

function positiveIntSchema(label, { required = true } = {}) {
  const schema = yup
    .number()
    .transform((_curr, orig) => {
      if (orig === undefined || orig === null || orig === '') return undefined;
      const num = Number(orig);
      return Number.isNaN(num) ? Number.NaN : num;
    })
    .typeError(`${label} must be a valid number`)
    .integer(`${label} must be a whole number`)
    .positive(`${label} must be greater than 0`);

  return required ? schema.required(`${label} is required`) : schema.optional();
}

function scheduledAtSchema({ required = true } = {}) {
  const schema = yup
    .date()
    .transform((_curr, orig) => {
      if (orig === undefined || orig === null || orig === '') return undefined;
      if (orig instanceof Date) return orig;
      if (typeof orig === 'string' || typeof orig === 'number') {
        const parsed = new Date(orig);
        return Number.isNaN(parsed.getTime()) ? new Date('invalid') : parsed;
      }
      return new Date('invalid');
    })
    .typeError('Schedule date and time must be a valid date')
    .test(
      'more-than-two-days',
      'Schedule date and time must be more than 1 days after today',
      (value) => {
        if (!value) return !required;
        return value > addDays(new Date(), 1);
      }
    );

  return required
    ? schema.required('Schedule date and time is required')
    : schema.optional();
}

export const stageIdParamSchema = yup.object({
  id: positiveIntSchema('ID', { required: true }),
});

export const stageListQuerySchema = yup.object({
  season_id: positiveIntSchema('Season', { required: false }),
  stage_type: yup
    .mixed()
    .oneOf(['HEAT', 'SEMIFINAL', 'FINAL'], 'Invalid stage type')
    .optional(),
  starting_port: positiveIntSchema('Departure port', { required: false }),
  finishing_port: positiveIntSchema('Arrival port', { required: false }),
  search: yup
    .string()
    .trim()
    .max(50, 'Search text must be at most 50 characters')
    .optional(),
  page: yup
    .number()
    .typeError('Page must be a number')
    .integer('Page must be an integer')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: yup
    .number()
    .typeError('Limit must be a number')
    .integer('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(50, 'Limit must be at most 50')
    .default(10),
  sortBy: yup
    .string()
    .oneOf(
      ['scheduled_at', 'stage_name', 'stage_type', 'distance_nm', 'stage_id'],
      'Invalid sort field'
    )
    .default('scheduled_at'),
  sortOrder: yup
    .string()
    .oneOf(['ASC', 'DESC', 'asc', 'desc'], 'Sort order must be ASC or DESC')
    .transform((val) => (val ? val.toUpperCase() : 'ASC'))
    .default('ASC'),
});

export const createStageSchema = yup.object({
  stage_name: yup
    .string()
    .trim()
    .required('Name is required')
    .max(50, 'Name must be at most 50 characters'),
  scheduled_at: scheduledAtSchema({ required: true }),
  timezone_offset: yup
    .string()
    .trim()
    .matches(TIMEZONE_OFFSET_REGEX, 'Timezone must follow ±HH:MM format (e.g. +03:00)')
    .default('+03:00'),
  stage_type: yup
    .mixed()
    .oneOf(['HEAT', 'SEMIFINAL', 'FINAL'], 'Invalid stage type')
    .default('HEAT'),
  starting_port: positiveIntSchema('Departure port', { required: true }),
  finishing_port: positiveIntSchema('Arrival port', { required: true }).test(
    'different-ports',
    'Departure and arrival ports must be different',
    function (value) {
      const { starting_port } = this.parent;
      if (value === undefined || starting_port === undefined) return true;
      return value !== starting_port;
    }
  ),
  season_id: positiveIntSchema('Season', { required: true }),
});

export const updateStageSchema = yup.object({
  stage_name: yup
    .string()
    .trim()
    .max(50, 'Name must be at most 50 characters')
    .optional(),
  scheduled_at: scheduledAtSchema({ required: false }),
  timezone_offset: yup
    .string()
    .trim()
    .matches(TIMEZONE_OFFSET_REGEX, 'Timezone must follow ±HH:MM format (e.g. +03:00)')
    .optional(),
  stage_type: yup
    .mixed()
    .oneOf(['HEAT', 'SEMIFINAL', 'FINAL'], 'Invalid stage type')
    .optional(),
  starting_port: positiveIntSchema('Departure port', { required: false }),
  finishing_port: positiveIntSchema('Arrival port', { required: false }).test(
    'different-ports-optional',
    'Departure and arrival ports must be different',
    function (value) {
      const { starting_port } = this.parent;
      if (value === undefined || starting_port === undefined) return true;
      return value !== starting_port;
    }
  ),
  season_id: positiveIntSchema('Season', { required: false }),
});
