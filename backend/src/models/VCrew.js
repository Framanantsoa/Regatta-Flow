import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').Sequelize} sequelize
 */
export default function defineVRanking(sequelize) {
    return sequelize.define('VCrew', 
    {
        season_club_id: 
            { type: DataTypes.INTEGER, primaryKey: true, },
        season_id: 
            { type: DataTypes.INTEGER, },
        season_name: 
            { type: DataTypes.STRING, },
        season_year: 
            { type: DataTypes.INTEGER, },
        season_status: 
            { type: DataTypes.STRING, },
        club_id: 
            { type: DataTypes.INTEGER, },
        club: 
            { type: DataTypes.STRING, },
        skipper: 
            { type: DataTypes.STRING, },
        gender: 
            { type: DataTypes.STRING, },
        ship_id: 
            { type: DataTypes.INTEGER, },
        ship: 
            { type: DataTypes.STRING, },
        membersCount: 
            { type: DataTypes.INTEGER, },
        sponsorsCount: 
            { type: DataTypes.INTEGER, },
    }, 
    {
        tableName: 'v_crews',
        timestamps: false,
    });
}
