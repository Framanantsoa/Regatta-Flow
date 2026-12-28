import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineSeasonClubMember(sequelize) {
    return sequelize.define('SeasonClubMember',
        {
            season_club_member_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            season_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            club_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            member_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
        },
        {
            tableName: 'season_club_members',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false,
        }
    );
}
