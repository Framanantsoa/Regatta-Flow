import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineStagePrediction(sequelize) {
   return sequelize.define(
      'StagePrediction',
      {
         prediction_id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
         },
         season_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
         },
         stage_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
         },
         ship_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
         },
         predicted_rank: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
         },
         win_probability: {
            type: DataTypes.DECIMAL(6, 5),
            allowNull: false,
         },
         score: {
            type: DataTypes.DECIMAL(8, 4),
            allowNull: false,
         },
         source_fingerprint: {
            type: DataTypes.STRING(64),
            allowNull: false,
         },
         computed_at: {
            type: DataTypes.DATE(3),
            allowNull: false,
            defaultValue: DataTypes.NOW,
         },
      },
      {
         tableName: 'stage_predictions',
         timestamps: false,
         indexes: [
            {
               unique: true,
               fields: ['ship_id', 'stage_id'],
               name: 'idx_stage_predictions_lookup',
            },
         ],
      }
   );
}
