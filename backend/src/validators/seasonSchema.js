import * as yup from 'yup';
import { addWeeks } from 'date-fns';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SEASON_STATUSES = ['UPCOMING', 'ACTIVE', 'COMPLETED', 'ARCHIVED'];


function parseDateOnly(value) {
   if (typeof value !== 'string' || !DATE_ONLY_REGEX.test(value)) {
      return null;
   }
   const [y, m, d] = value.split('-').map(Number);
   const dt = new Date(Date.UTC(y, m - 1, d));
   if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d
   ) {
      return null;
   }
   return dt;
}

function dateOnlySchema(label, { required = true } = {}) {
   const schema = yup
      .string()
      .trim()
      .test('valid-date-only', `${label} must be a valid YYYY-MM-DD date`, (val) => {
         if (val === undefined || val === null || val === '') return !required;
         return parseDateOnly(val) !== null;
      });

   return required ? schema.required(`${label} is required`) : schema.optional();
}

function hasMinOneWeekSpan(startValue, endValue) {
   const start = parseDateOnly(startValue);
   const end = parseDateOnly(endValue);
   if (!start || !end) return true;
   return end >= addWeeks(start, 1);
}

export const seasonIdParamSchema = yup.object({
   id: yup
      .number()
      .transform((_curr, orig) => {
         if (orig === undefined || orig === null || orig === '') return Number.NaN;
         const num = Number(orig);
         return Number.isInteger(num) ? num : Number.NaN;
      })
      .typeError('Season ID must be a valid integer')
      .integer('Season ID must be a whole number')
      .positive('Season ID must be greater than 0')
      .required('Season ID is required'),
});

export const createSeasonSchema = yup.object({
   season_name: yup
      .string()
      .trim()
      .min(1, 'Season name is required')
      .max(50, 'Season name must be at most 50 characters')
      .required('Season name is required'),
   season_year: yup
      .number()
      .transform((_curr, orig) => {
         if (orig === undefined || orig === null || orig === '') return Number.NaN;
         const num = Number(orig);
         return Number.isInteger(num) ? num : Number.NaN;
      })
      .typeError('Season year must be a valid number')
      .integer('Season year must be a whole number')
      .min(1900, 'Season year must be at least 1900')
      .max(2900, 'Season year must be at most 2900')
      .required('Season year is required'),
   start_date: dateOnlySchema('Start date', { required: true }),
   end_date: dateOnlySchema('End date', { required: true }).test(
      'min-one-week',
      'End date must be at least 1 week after start date',
      function (value) {
         return hasMinOneWeekSpan(this.parent.start_date, value);
      }
   ),
   status: yup
      .mixed()
      .oneOf(SEASON_STATUSES, 'Invalid season status')
      .default('UPCOMING'),
});

export const updateSeasonSchema = yup.object({
   season_name: yup
      .string()
      .trim()
      .min(1, 'Season name cannot be empty')
      .max(50, 'Season name must be at most 50 characters')
      .optional(),
   season_year: yup
      .number()
      .transform((_curr, orig) => {
         if (orig === undefined || orig === null || orig === '') return Number.NaN;
         const num = Number(orig);
         return Number.isInteger(num) ? num : Number.NaN;
      })
      .typeError('Season year must be a valid number')
      .integer('Season year must be a whole number')
      .min(1900, 'Season year must be at least 1900')
      .max(65535, 'Season year must be at most 65535')
      .optional(),
   start_date: dateOnlySchema('Start date', { required: false }),
   end_date: dateOnlySchema('End date', { required: false }).test(
      'min-one-week-optional',
      'End date must be at least 1 week after start date',
      function (value) {
         return hasMinOneWeekSpan(this.parent.start_date, value);
      }
   ),
   status: yup
      .mixed()
      .oneOf(SEASON_STATUSES, 'Invalid season status')
      .optional(),
});
