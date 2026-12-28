import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineVRanking(sequelize) {
  return sequelize.define(
    'VRanking',
    {
      ranking_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      stage_id: {
        type: DataTypes.INTEGER,
      },
      season_id: {
        type: DataTypes.INTEGER,
      },
      ship_id: {
        type: DataTypes.INTEGER,
      },
      finish_position: {
        type: DataTypes.INTEGER,
      },
      elapsed_times: {
        type: DataTypes.TIME(3),
      },
      race_status: {
        type: DataTypes.ENUM('FINISHED', 'DNF', 'DNS', 'DSQ'),
      },
      point_id: {
        type: DataTypes.INTEGER,
      },
      point_value: {
        type: DataTypes.INTEGER,
      },
    },
    {
      tableName: 'v_rankings',
      timestamps: false,
    }
  );
}
