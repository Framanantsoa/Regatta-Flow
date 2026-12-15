import * as yup from 'yup';

const RACE_STATUSES = ['FINISHED', 'DNF', 'DNS', 'DSQ'];
// Accepts HH:MM:SS or HH:MM:SS.mmm (e.g. "01:14:22" or "01:14:22.450")
const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?$/;

export const standingListQuerySchema = yup.object({
  stage_id: yup
    .number()
    .transform((val, orig) => (orig === '' || orig === undefined || orig === null ? undefined : val))
    .typeError('Stage ID must be a number')
    .integer('Stage ID must be an integer')
    .positive('Stage ID must be positive')
    .required('Stage ID is required'),
});

const rankingItemSchema = yup.object({
  ship_id: yup
    .number()
    .typeError('Ship ID must be a number')
    .integer('Ship ID must be an integer')
    .positive('Ship ID must be positive')
    .required('Ship ID is required'),
  elapsed_times: yup
    .string()
    .nullable()
    .transform((val) => (val === '' ? null : val))
    .matches(TIME_REGEX, 'Elapsed times must be in HH:MM:SS or HH:MM:SS.mmm format')
    .when('race_status', {
      is: 'FINISHED',
      then: (schema) => schema.required('Elapsed times is required when race status is FINISHED'),
      otherwise: (schema) => schema.nullable(),
    }),
  race_status: yup
    .string()
    .oneOf(RACE_STATUSES, `Race status must be one of: ${RACE_STATUSES.join(', ')}`)
    .required('Race status is required'),
});

export const createStandingSchema = yup.object({
  stage_id: yup
    .number()
    .typeError('Stage ID must be a number')
    .integer('Stage ID must be an integer')
    .positive('Stage ID must be positive')
    .required('Stage ID is required'),
  ranking: yup
    .array()
    .of(rankingItemSchema)
    .min(1, 'Ranking must contain at least one ship entry')
    .required('Ranking is required')
    .test('unique-ships', 'Duplicate Ship ID entries are not allowed in the same stage', (items) => {
      if (!Array.isArray(items)) return true;
      const ids = items.map((item) => item?.ship_id).filter(Boolean);
      return new Set(ids).size === ids.length;
    }),
});

export const updateStandingSchema = yup.object({
  ranking: yup
    .array()
    .of(rankingItemSchema)
    .min(1, 'Ranking must contain at least one ship entry')
    .required('Ranking is required')
    .test('unique-ships', 'Duplicate Ship ID entries are not allowed in the same stage', (items) => {
      if (!Array.isArray(items)) return true;
      const ids = items.map((item) => item?.ship_id).filter(Boolean);
      return new Set(ids).size === ids.length;
    }),
});

export const stageIdParamSchema = yup.object({
  stageId: yup
    .number()
    .typeError('Stage ID must be a number')
    .integer('Stage ID must be an integer')
    .positive('Stage ID must be positive')
    .required('Stage ID is required'),
});

export const eligibleShipsQuerySchema = yup.object({
  stage_id: yup
    .number()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .integer()
    .positive()
    .required('Stage ID is required')
});
