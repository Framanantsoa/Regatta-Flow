import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineSeasonClub(sequelize) {
  return sequelize.define(
    'SeasonClub',
    {
      season_club_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      season_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      club_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'season_clubs',
      timestamps: false,
      indexes: [
        {
          unique: true,
          fields: ['season_id', 'club_id'],
          name: 'uq_season_clubs',
        },
      ],
    }
  );
}
