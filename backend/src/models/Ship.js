import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineShip(sequelize) {
  return sequelize.define(
    'Ship',
    {
      ship_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      ship_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      ship_size: {
        type: DataTypes.DECIMAL(15, 2),
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      club_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'ships',
      timestamps: false,
    }
  );
}
