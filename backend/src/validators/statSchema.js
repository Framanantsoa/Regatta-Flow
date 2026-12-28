import * as yup from 'yup';

export const seasonStatsQuerySchema = yup.object({
   season_id: yup
      .number()
      .transform((value, originalValue) =>
         originalValue === '' || originalValue == null ? NaN : Number(originalValue)
      )
      .integer('season_id must be an integer')
      .positive('season_id must be a positive integer')
      .required('season_id is required'),
});
