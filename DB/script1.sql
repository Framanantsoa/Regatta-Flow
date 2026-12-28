CREATE TABLE ports (
    port_id INT AUTO_INCREMENT,
    port_name VARCHAR(50) NOT NULL,
    PRIMARY KEY (port_id)
);

CREATE TABLE port_distances (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    port_a_id INT NOT NULL,
    port_b_id INT NOT NULL,
    distance_nm DECIMAL(7, 2) NOT NULL,
    CONSTRAINT uq_port_distances_pair UNIQUE (port_a_id, port_b_id),
    CONSTRAINT chk_port_distances_order CHECK (port_a_id < port_b_id),
    FOREIGN KEY (port_a_id) REFERENCES ports(port_id),
    FOREIGN KEY (port_b_id) REFERENCES ports(port_id)
);

CREATE TABLE seasons (
    season_id INT AUTO_INCREMENT,
    season_name VARCHAR(50) NOT NULL,
    season_year SMALLINT UNSIGNED NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('UPCOMING', 'ACTIVE', 'COMPLETED', 'ARCHIVED') NOT NULL DEFAULT 'UPCOMING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
     ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (season_id)
);

CREATE TABLE stages (
    stage_id INT AUTO_INCREMENT,
    stage_name VARCHAR(50) NOT NULL,
    scheduled_at DATETIME(3) NOT NULL,
    timezone_offset VARCHAR(6) NOT NULL DEFAULT '+00:00',
    starting_port INT NOT NULL,
    finishing_port INT NOT NULL,
    season_id INT NOT NULL,
    PRIMARY KEY (stage_id),
    FOREIGN KEY (season_id) REFERENCES seasons(season_id),
    FOREIGN KEY (starting_port) REFERENCES ports(port_id),
    FOREIGN KEY (finishing_port) REFERENCES ports(port_id)
);

CREATE TABLE skippers (
    skipper_id INT AUTO_INCREMENT,
    skipper_name VARCHAR(70) NOT NULL,
    birthday DATE NOT NULL,
    gender ENUM('MALE', 'FEMALE') NOT NULL,
    PRIMARY KEY (skipper_id)
);

CREATE TABLE clubs (
    club_id INT AUTO_INCREMENT,
    club_name VARCHAR(80) NOT NULL,
    skipper_id INT NULL,
    PRIMARY KEY (club_id),
    FOREIGN KEY (skipper_id) REFERENCES skippers(skipper_id)
);

CREATE TABLE sponsors (
    sponsor_id INT AUTO_INCREMENT,
    sponsor_name VARCHAR(70) NOT NULL,
    gender ENUM('MALE', 'FEMALE') NULL,
    PRIMARY KEY (sponsor_id)
);

CREATE TABLE categories (
    category_id INT AUTO_INCREMENT,
    category_name VARCHAR(40) NOT NULL,
    PRIMARY KEY (category_id)
);

CREATE TABLE ships (
    ship_id INT AUTO_INCREMENT,
    ship_name VARCHAR(50) NOT NULL,
    ship_size DECIMAL(15, 2) NOT NULL,
    category_id INT NOT NULL,
    club_id INT NOT NULL,
    PRIMARY KEY (ship_id),
    FOREIGN KEY (category_id) REFERENCES categories(category_id),
    FOREIGN KEY (club_id) REFERENCES clubs(club_id)
);

CREATE TABLE ship_sponsors (
    ship_sponsor_id INT AUTO_INCREMENT,
    ship_id INT NOT NULL,
    sponsor_id INT,
    spent_money DECIMAL(18, 2),
    PRIMARY KEY (ship_sponsor_id),
    FOREIGN KEY (ship_id) REFERENCES ships(ship_id),
    FOREIGN KEY (sponsor_id) REFERENCES sponsors(sponsor_id)
);

CREATE TABLE club_members (
    member_id INT AUTO_INCREMENT,
    member_name VARCHAR(70) NOT NULL,
    member_birthday DATE,
    gender ENUM('MALE', 'FEMALE') NOT NULL,
    club_id INT NOT NULL,
    PRIMARY KEY (member_id),
    FOREIGN KEY (club_id) REFERENCES clubs(club_id)
);

CREATE TABLE season_clubs (
    season_club_id INT AUTO_INCREMENT PRIMARY KEY,
    season_id INT NOT NULL,
    club_id INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
     ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_season_clubs UNIQUE (season_id, club_id),
    FOREIGN KEY (season_id) REFERENCES seasons(season_id),
    FOREIGN KEY (club_id) REFERENCES clubs(club_id)
);

CREATE TABLE season_club_members (
    season_club_member_id INT AUTO_INCREMENT PRIMARY KEY,
    season_id INT NOT NULL,
    club_id INT NOT NULL,
    member_id INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_season_club_member UNIQUE (season_id, club_id, member_id),
    CONSTRAINT fk_scm_season FOREIGN KEY (season_id) REFERENCES seasons(season_id),
    CONSTRAINT fk_scm_club FOREIGN KEY (club_id) REFERENCES clubs(club_id),
    CONSTRAINT fk_scm_member FOREIGN KEY (member_id) REFERENCES club_members(member_id)
);

CREATE TABLE points (
    point_id INT AUTO_INCREMENT,
    point_value INT,
    PRIMARY KEY (point_id)
);

CREATE TABLE rankings (
    ranking_id INT AUTO_INCREMENT,
    stage_id INT NOT NULL,
    ship_id INT NOT NULL,
    finish_position INT NULL,
    elapsed_times TIME(3) NULL,
    race_status ENUM('FINISHED', 'DNF', 'DNS', 'DSQ') NOT NULL DEFAULT 'FINISHED',
    point_id INT NULL,
    PRIMARY KEY (ranking_id),
    UNIQUE (stage_id, ship_id),
    FOREIGN KEY (stage_id) REFERENCES stages(stage_id),
    FOREIGN KEY (ship_id) REFERENCES ships(ship_id),
    FOREIGN KEY (point_id) REFERENCES points(point_id)
);

CREATE TABLE stage_predictions (
    prediction_id BIGINT NOT NULL AUTO_INCREMENT,
    season_id INT NOT NULL,
    stage_id INT NOT NULL,
    ship_id INT NOT NULL,
    predicted_rank INT UNSIGNED NOT NULL,
    win_probability DECIMAL(6,5) NOT NULL,
    score DECIMAL(8,4) NOT NULL,
    source_fingerprint CHAR(64) NOT NULL,
    computed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (prediction_id),
    UNIQUE KEY uq_stage_predictions_stage_ship (stage_id, ship_id),

    FOREIGN KEY (season_id) REFERENCES seasons (season_id) ON DELETE CASCADE,
    FOREIGN KEY (stage_id) REFERENCES stages (stage_id)  ON DELETE CASCADE,
    FOREIGN KEY (ship_id) REFERENCES ships (ship_id)   ON DELETE CASCADE
);


-- ALTERS
ALTER TABLE seasons
    ADD CONSTRAINT uq_seasons_season_name UNIQUE (season_name),
    ADD CONSTRAINT chk_seasons_date_range CHECK (end_date >= start_date);

ALTER TABLE stages
    ADD COLUMN stage_type ENUM('HEAT', 'SEMIFINAL', 'FINAL') NOT NULL DEFAULT 'HEAT';

ALTER TABLE ports
    ADD COLUMN image_url VARCHAR(255) NULL;

ALTER TABLE stages
    ADD COLUMN created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
     ON UPDATE CURRENT_TIMESTAMP(3),
    ADD COLUMN deleted_at DATETIME(3) NULL,
    ADD UNIQUE KEY uq_stages_scheduled_at (scheduled_at);

ALTER TABLE ship_sponsors
    ADD COLUMN season_id INT NULL,
    ADD CONSTRAINT fk_ship_sponsors_season FOREIGN KEY (season_id) REFERENCES seasons(season_id),
    ADD CONSTRAINT uq_ship_sponsors_ship_sponsor_season UNIQUE (ship_id, sponsor_id, season_id);

ALTER TABLE clubs ADD CONSTRAINT uq_clubs_club_name UNIQUE (club_name);

ALTER TABLE ships ADD CONSTRAINT uq_ships_ship_name UNIQUE (ship_name),
    MODIFY COLUMN ship_size DECIMAL(15, 2) NULL DEFAULT NULL;

ALTER TABLE skippers ADD CONSTRAINT uq_skippers_skipper_name UNIQUE (skipper_name);

ALTER TABLE sponsors ADD CONSTRAINT uq_sponsors_sponsor_name UNIQUE (sponsor_name);


-- INDEXES
CREATE INDEX idx_stages_deleted_at ON stages (deleted_at);

CREATE INDEX idx_stage_predictions_lookup ON stage_predictions (ship_id, stage_id);


-- VIEWS
CREATE OR REPLACE VIEW v_stages AS
SELECT
    s.stage_id,
    s.stage_name,
    s.scheduled_at,
    s.timezone_offset,
    s.stage_type,
    s.season_id,
    se.season_name,
    s.created_at,
    s.updated_at,
    s.deleted_at,
    sp.port_id AS starting_port_id,
    sp.port_name AS starting_port,
    fp.port_id AS finishing_port_id,
    fp.port_name AS finishing_port,
    COALESCE(pd.distance_nm, 0) AS distance_nm
FROM stages s
JOIN seasons se ON se.season_id = s.season_id
JOIN ports sp ON sp.port_id = s.starting_port
JOIN ports fp ON fp.port_id = s.finishing_port
LEFT JOIN port_distances pd
    ON pd.port_a_id = LEAST(s.starting_port, s.finishing_port)
    AND pd.port_b_id = GREATEST(s.starting_port, s.finishing_port)
WHERE s.deleted_at IS NULL;

CREATE OR REPLACE VIEW v_crews AS
SELECT
    sc.season_club_id,
    sc.season_id,
    se.season_name,
    se.season_year,
    se.status AS season_status,
    c.club_id,
    c.club_name AS club,
    COALESCE(sk.skipper_name, '') AS skipper,
    COALESCE(sk.gender, '') AS gender,
    sh.ship_id,
    COALESCE(sh.ship_name, '') AS ship,
    COALESCE(mc.members_count, 0) AS membersCount,
    COALESCE(spc.sponsors_count, 0) AS sponsorsCount
FROM season_clubs sc
JOIN seasons se ON se.season_id = sc.season_id
JOIN clubs c ON c.club_id = sc.club_id
LEFT JOIN skippers sk ON sk.skipper_id = c.skipper_id
LEFT JOIN ships sh ON sh.club_id = c.club_id
LEFT JOIN (
    SELECT
        season_id,
        club_id,
        COUNT(DISTINCT member_id) AS members_count
    FROM season_club_members
    GROUP BY season_id, club_id
) mc
    ON mc.season_id = sc.season_id
   AND mc.club_id = sc.club_id
LEFT JOIN (
    SELECT
        season_id,
        ship_id,
        COUNT(DISTINCT sponsor_id) AS sponsors_count
    FROM ship_sponsors
    GROUP BY season_id, ship_id
) spc
    ON spc.season_id = sc.season_id
   AND spc.ship_id = sh.ship_id;

CREATE OR REPLACE VIEW v_rankings AS
SELECT
    r.ranking_id,
    r.stage_id,
    st.season_id,
    r.ship_id,
    r.finish_position,
    r.elapsed_times,
    r.race_status,
    r.point_id,
    COALESCE(p.point_value, 0) AS point_value
FROM rankings r
JOIN stages st ON st.stage_id = r.stage_id
LEFT JOIN points p ON p.point_id = r.point_id
WHERE st.deleted_at IS NULL;


-- PROCEDURES
-- DELIMITER $$

-- DROP PROCEDURE IF EXISTS sp_get_season_actual_summary $$
-- DROP PROCEDURE IF EXISTS sp_get_season_actual_boats $$

-- CREATE PROCEDURE sp_get_season_actual_summary(IN p_season_id INT)
-- BEGIN
--     DECLARE v_exists INT DEFAULT 0;

--     SELECT COUNT(*)
--       INTO v_exists
--       FROM seasons
--      WHERE season_id = p_season_id;

--     IF v_exists = 0 THEN
--         SIGNAL SQLSTATE '45000'
--             SET MESSAGE_TEXT = 'Season not found';
--     END IF;

--     SELECT
--         COALESCE(s.stages_completed, 0) AS stagesCompleted,
--         COALESCE(leader.ship_name, '') AS topBoat,
--         COALESCE(ROUND(r_stats.avg_points, 1), 0) AS avgPoints
--     FROM (SELECT p_season_id AS season_id) base
--     LEFT JOIN (
--         SELECT
--             vr.season_id,
--             COUNT(DISTINCT vr.stage_id) AS stages_completed
--         FROM v_rankings vr
--         WHERE vr.season_id = p_season_id
--         GROUP BY vr.season_id
--     ) s ON s.season_id = base.season_id
--     LEFT JOIN (
--         SELECT
--             vr.season_id,
--             AVG(vr.point_value) AS avg_points
--         FROM v_rankings vr
--         WHERE vr.season_id = p_season_id
--         GROUP BY vr.season_id
--     ) r_stats ON r_stats.season_id = base.season_id
--     LEFT JOIN (
--         SELECT
--             vr.season_id,
--             sh.ship_name,
--             SUM(vr.point_value) AS total_points
--         FROM v_rankings vr
--         JOIN ships sh ON sh.ship_id = vr.ship_id
--         WHERE vr.season_id = p_season_id
--         GROUP BY vr.season_id, sh.ship_id, sh.ship_name
--         ORDER BY total_points DESC, sh.ship_name ASC
--         LIMIT 1
--     ) leader ON leader.season_id = base.season_id;
-- END $$

-- CREATE PROCEDURE sp_get_season_actual_boats(IN p_season_id INT)
-- BEGIN
--     DECLARE v_exists INT DEFAULT 0;

--     SELECT COUNT(*)
--       INTO v_exists
--       FROM seasons
--      WHERE season_id = p_season_id;

--     IF v_exists = 0 THEN
--         SIGNAL SQLSTATE '45000'
--             SET MESSAGE_TEXT = 'Season not found';
--     END IF;

--     SELECT
--         sh.ship_id AS shipId,
--         sh.ship_name AS name,
--         c.club_name AS club,
--         COALESCE(SUM(vr.point_value), 0) AS points,
--         COALESCE(
--             ROUND(
--                 (
--                     SUM(
--                         CASE
--                             WHEN vr.race_status = 'FINISHED'
--                              AND vr.finish_position IS NOT NULL
--                              AND vr.finish_position <= 3
--                             THEN 1 ELSE 0
--                         END
--                     ) * 100.0
--                 ) / NULLIF(COUNT(vr.ranking_id), 0),
--                 1
--             ),
--             0.0
--         ) AS top3Rate
--     FROM v_rankings vr
--     JOIN ships sh ON sh.ship_id = vr.ship_id
--     JOIN clubs c ON c.club_id = sh.club_id
--     WHERE vr.season_id = p_season_id
--     GROUP BY sh.ship_id, sh.ship_name, c.club_name
--     ORDER BY points DESC, top3Rate DESC, sh.ship_name ASC;
-- END $$

-- DELIMITER ;
