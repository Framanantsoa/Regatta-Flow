import * as yup from 'yup';

const GENDER_VALUES = ['MALE', 'FEMALE'];

const memberItemSchema = yup.object({
  member_name: yup
    .string()
    .trim()
    .min(1, 'Member name is required')
    .max(70, 'Member name must be at most 70 characters')
    .required('Member name is required'),
  member_birthday: yup
    .string()
    .trim()
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Member birthday must be YYYY-MM-DD')
    .nullable()
    .transform((val) => (val === '' ? null : val))
    .default(null),
  gender: yup
    .string()
    .oneOf(GENDER_VALUES, 'Member gender must be MALE or FEMALE')
    .required('Member gender is required'),
});

const sponsorItemSchema = yup.object({
  sponsor_name: yup
    .string()
    .trim()
    .min(1, 'Sponsor name is required')
    .max(70, 'Sponsor name must be at most 70 characters')
    .required('Sponsor name is required'),
  gender: yup
    .string()
    .oneOf(GENDER_VALUES, 'Sponsor gender must be MALE or FEMALE')
    .nullable()
    .transform((val) => (val === '' ? null : val))
    .default(null),
  spent_money: yup
    .number()
    .typeError('Spent money must be a number')
    .min(0, 'Spent money cannot be negative')
    .nullable()
    .transform((val, orig) => (orig === '' || orig === undefined ? null : val))
    .default(null),
});

export const crewIdParamSchema = yup.object({
  id: yup
    .number()
    .typeError('Crew ID must be a number')
    .integer('Crew ID must be an integer')
    .positive('Crew ID must be a positive number')
    .required('Crew ID is required'),
});

export const lookupNameQuerySchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, 'Name query parameter is required')
    .max(80, 'Name query parameter must be at most 80 characters')
    .required('Name query parameter is required'),
});

export const crewListQuerySchema = yup.object({
  season_id: yup
    .number()
    .typeError('Season ID must be a number')
    .integer('Season ID must be an integer')
    .positive('Season ID must be a positive number')
    .nullable()
    .transform((val, orig) => (orig === '' || orig === undefined ? null : val))
    .default(null),
  search: yup
    .string()
    .trim()
    .max(80, 'Search query must be at most 80 characters')
    .default(''),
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
    .max(100, 'Limit must be at most 100')
    .default(10),
});

export const createCrewSchema = yup.object({
  season_id: yup
    .number()
    .typeError('Season ID must be a number')
    .integer('Season ID must be an integer')
    .positive('Season ID must be a positive number')
    .required('Season is required'),
  skipper_name: yup
    .string()
    .trim()
    .min(1, 'Skipper name is required')
    .max(70, 'Skipper name must be at most 70 characters')
    .required('Skipper name is required'),
  gender: yup
    .string()
    .oneOf(GENDER_VALUES, 'Skipper gender must be MALE or FEMALE')
    .required('Skipper gender is required'),
  birthday: yup
    .string()
    .trim()
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Birthday must be YYYY-MM-DD')
    .required('Skipper birthday is required'),
  club_name: yup
    .string()
    .trim()
    .min(1, 'Club name is required')
    .max(80, 'Club name must be at most 80 characters')
    .required('Club name is required'),
  ship_name: yup
    .string()
    .trim()
    .min(1, 'Ship name is required')
    .max(50, 'Ship name must be at most 50 characters')
    .required('Ship name is required'),
  category_id: yup
    .number()
    .typeError('Category ID must be a number')
    .integer('Category ID must be an integer')
    .positive('Category ID must be a positive number')
    .required('Ship category is required'),
  ship_size: yup
    .number()
    .typeError('Ship size must be a number')
    .positive('Ship size must be greater than 0')
    .max(9999999999999.99, 'Ship size exceeds maximum allowed value')
    .nullable(),
  members: yup.array().of(memberItemSchema).default([]),
  sponsors: yup.array().of(sponsorItemSchema).default([]),
});

export const updateCrewSchema = yup.object({
  season_id: yup
    .number()
    .typeError('Season ID must be a number')
    .integer('Season ID must be an integer')
    .positive('Season ID must be a positive number')
    .required('Season is required'),
  skipper_name: yup
    .string()
    .trim()
    .min(1, 'Skipper name cannot be empty')
    .max(70, 'Skipper name must be at most 70 characters'),
  gender: yup
    .string()
    .oneOf(GENDER_VALUES, 'Skipper gender must be MALE or FEMALE'),
  birthday: yup
    .string()
    .trim()
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Birthday must be YYYY-MM-DD'),
  club_name: yup
    .string()
    .trim()
    .min(1, 'Club name cannot be empty')
    .max(80, 'Club name must be at most 80 characters'),
  ship_name: yup
    .string()
    .trim()
    .min(1, 'Ship name cannot be empty')
    .max(50, 'Ship name must be at most 50 characters'),
  category_id: yup
    .number()
    .typeError('Category ID must be a number')
    .integer('Category ID must be an integer')
    .positive('Category ID must be a positive number')
    .nullable(),
  ship_size: yup
    .number()
    .typeError('Ship size must be a number')
    .positive('Ship size must be greater than 0')
    .max(9999999999999.99, 'Ship size exceeds maximum allowed value')
    .nullable(),
  members: yup.array().of(memberItemSchema),
  sponsors: yup.array().of(sponsorItemSchema),
});
