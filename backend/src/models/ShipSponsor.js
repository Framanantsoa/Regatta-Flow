import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineShipSponsor(sequelize) {
  return sequelize.define(
    'ShipSponsor',
    {
      ship_sponsor_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      ship_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sponsor_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      season_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      spent_money: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: true,
      },
    },
    {
      tableName: 'ship_sponsors',
      timestamps: false,
    }
  );
}
