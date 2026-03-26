-- --------------------------------------------------------
-- 1) broker
-- --------------------------------------------------------
CREATE TABLE `broker` (
    `broker_id`      TINYINT       NOT NULL AUTO_INCREMENT,
    `broker_name`    VARCHAR(10)   NOT NULL,
    `broker_code`    VARCHAR(5)    NOT NULL COMMENT 'UNIQUE',
    `broker_address` VARCHAR(500)  NOT NULL,
    PRIMARY KEY (`broker_id`),
    UNIQUE KEY `uk_broker_code` (`broker_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 2) company
-- --------------------------------------------------------
CREATE TABLE `company` (
    `company_id`   INT          NOT NULL AUTO_INCREMENT COMMENT '기업 PK',
    `company_name` VARCHAR(100) NOT NULL,
    `stock_code`   VARCHAR(10)  NOT NULL COMMENT 'UNIQUE',
    `sector`       VARCHAR(50)  NOT NULL,
    `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`company_id`),
    UNIQUE KEY `uk_stock_code` (`stock_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 3) member
-- --------------------------------------------------------
CREATE TABLE `member` (
    `member_id`  INT          NOT NULL AUTO_INCREMENT COMMENT '사용자 id',
    `name`       VARCHAR(20)  NULL     COMMENT '이름',
    `nickname`   VARCHAR(15)  NULL     COMMENT 'UNIQUE',
    `profile`    VARCHAR(128) NULL     COMMENT '사용자 프로필 URL',
    `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` DATETIME     NULL,
    PRIMARY KEY (`member_id`),
    UNIQUE KEY `uk_nickname` (`nickname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 4) badge
-- --------------------------------------------------------
CREATE TABLE `badge` (
    `badge_id`    INT          NOT NULL AUTO_INCREMENT COMMENT '뱃지id',
    `code`        VARCHAR(30)  NOT NULL COMMENT '뱃지 식별 코드 (예: PROFIT_TOP_10)',
    `name`        VARCHAR(20)  NOT NULL COMMENT '뱃지 이름',
    `description` VARCHAR(100) NOT NULL COMMENT '뱃지 설명',
    `icon_url`    VARCHAR(255) NOT NULL COMMENT '뱃지 아이콘 이미지 URL',
    PRIMARY KEY (`badge_id`),
    UNIQUE KEY `uk_badge_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 5) notification_type
-- --------------------------------------------------------
CREATE TABLE `notification_type` (
    `notification_type_id` INT          NOT NULL AUTO_INCREMENT COMMENT '알림유형ID',
    `code`                 VARCHAR(30)  NOT NULL COMMENT '알림코드 (예: IPO_SUB)',
    `description`          VARCHAR(100) NOT NULL COMMENT '알림설명(예: 청약 당일 알림)',
    PRIMARY KEY (`notification_type_id`),
    UNIQUE KEY `uk_noti_type_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 6) ipo
-- --------------------------------------------------------
CREATE TABLE `ipo` (
    `ipo_id`           INT                                                        NOT NULL AUTO_INCREMENT COMMENT '공모주 id',
    `company_id`       INT                                                        NOT NULL COMMENT '기업 FK',
    `df_start_dt`      DATETIME                                                   NULL,
    `df_end_dt`        DATETIME                                                   NULL,
    `sub_start_dt`     DATETIME                                                   NULL,
    `sub_end_dt`       DATETIME                                                   NULL,
    `refund_dt`        DATETIME                                                   NULL,
    `listing_dt`       DATETIME                                                   NULL,
    `hope_price_min`   INT                                                        NULL,
    `hope_price_max`   INT                                                        NULL,
    `final_price`      INT                                                        NULL,
    `total_shares`     BIGINT                                                     NULL,
    `total_amount`     BIGINT                                                     NULL,
    `min_sub_qty`      INT                                                        NULL,
    `min_margin_amt`   INT                                                        NULL,
    `initial_open_price` INT                                                      NULL     COMMENT '상장일 시초가',
    `initial_high_price` INT                                                      NULL     COMMENT '상장일 최고가',
    `initial_close_price` INT                                                     NULL     COMMENT '상장일 종가',
    `put_back_option`  BOOLEAN                                                    NULL     COMMENT '환매청구권 여부 (True:있음, False:없음)',
    `inst_part_cnt`    INT                                                        NULL,
    `inst_comp_rate`   DECIMAL(8,2)                                               NULL,
    `pledge_rate`      DECIMAL(5,2)                                               NULL     COMMENT '의무보유 확약 비율(%)',
    `circulating_rate` DECIMAL(5,2)                                               NULL     COMMENT '유통가능물량 비율(%)',
    `old_share_ratio`  DECIMAL(5,2)                                               NULL     COMMENT '구주매출 비율(%)',
    `status`           ENUM('SCHEDULED','IN_PROGRESS','COMPLETED','CANCELED')     NOT NULL DEFAULT 'SCHEDULED' COMMENT '공모상태',
    `created_at`       DATETIME                                                   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`       DATETIME                                                   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`ipo_id`),
    CONSTRAINT `fk_ipo_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 7) company_finance
-- --------------------------------------------------------
CREATE TABLE `company_finance` (
    `finance_id` INT    NOT NULL AUTO_INCREMENT COMMENT '재무 PK',
    `company_id` INT    NOT NULL COMMENT '기업 FK',
    `base_year`  INT    NOT NULL COMMENT '결산 연도 (예: 2024)',
    `revenue`    BIGINT NOT NULL,
    `op_profit`  BIGINT NOT NULL,
    `net_income` BIGINT NOT NULL,
    PRIMARY KEY (`finance_id`),
    CONSTRAINT `fk_cf_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 8) notification
-- --------------------------------------------------------
CREATE TABLE `notification` (
    `notification_id`      INT                              NOT NULL AUTO_INCREMENT COMMENT '알림 id',
    `member_id`            INT                              NOT NULL COMMENT '사용자 id',
    `actor_member_id`      INT                              NULL     COMMENT '사용자 id',
    `notification_type_id` INT                              NOT NULL COMMENT '알림유형ID',
    `title`                VARCHAR(100)                     NOT NULL COMMENT '알림 제목',
    `content`              VARCHAR(255)                     NOT NULL COMMENT '알림 내용',
    `sent_at`              DATETIME                         NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '알림 발송 시간',
    `is_read`              BOOLEAN                          NOT NULL DEFAULT FALSE COMMENT '알림 확인 여부',
    `source_type`          ENUM('IPO','POST','COMMENT')     NOT NULL COMMENT '알림이 참조하는 데이터의 유형',
    `source_id`            INT                              NOT NULL COMMENT '알림이 참조하는 데이터의 ID',
    PRIMARY KEY (`notification_id`),
    CONSTRAINT `fk_noti_member`      FOREIGN KEY (`member_id`)            REFERENCES `member` (`member_id`),
    CONSTRAINT `fk_noti_actor`       FOREIGN KEY (`actor_member_id`)      REFERENCES `member` (`member_id`),
    CONSTRAINT `fk_noti_type`        FOREIGN KEY (`notification_type_id`) REFERENCES `notification_type` (`notification_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 9) post
-- --------------------------------------------------------
CREATE TABLE `post` (
    `post_id`       INT          NOT NULL AUTO_INCREMENT COMMENT '게시글 id',
    `company_id`    INT          NOT NULL COMMENT '기업 PK',
    `member_id`     INT          NOT NULL COMMENT '사용자 id',
    `title`         VARCHAR(255) NOT NULL,
    `content`       TEXT         NOT NULL COMMENT '게시글 내용',
    `like_count`    INT          NOT NULL DEFAULT 0,
    `comment_count` INT          NOT NULL DEFAULT 0,
    `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `is_deleted`    BOOLEAN      NOT NULL DEFAULT FALSE COMMENT 'DEFAULT FALSE',
    `deleted_at`    DATETIME     NULL,
    PRIMARY KEY (`post_id`),
    CONSTRAINT `fk_post_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`),
    CONSTRAINT `fk_post_member`  FOREIGN KEY (`member_id`)  REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 10) reply
-- --------------------------------------------------------
CREATE TABLE `reply` (
    `reply_id`   INT      NOT NULL AUTO_INCREMENT,
    `post_id`    INT      NOT NULL COMMENT '게시글 id',
    `member_id`  INT      NOT NULL COMMENT '현댓글을 작성한 사용자',
    `content`    TEXT     NOT NULL,
    `like_count` INT      NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `is_deleted` BOOLEAN  NOT NULL DEFAULT FALSE COMMENT 'DEFAULT FALSE',
    `deleted_at` DATETIME NULL,
    PRIMARY KEY (`reply_id`),
    CONSTRAINT `fk_reply_post`   FOREIGN KEY (`post_id`)   REFERENCES `post` (`post_id`),
    CONSTRAINT `fk_reply_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 11) comment_like
-- --------------------------------------------------------
CREATE TABLE `comment_like` (
    `reply_id`   INT      NOT NULL,
    `member_id`  INT      NOT NULL COMMENT '사용자 id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`reply_id`, `member_id`),
    CONSTRAINT `fk_cl_reply`  FOREIGN KEY (`reply_id`)  REFERENCES `reply` (`reply_id`),
    CONSTRAINT `fk_cl_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 12) post_like
-- --------------------------------------------------------
CREATE TABLE `post_like` (
    `post_id`    INT      NOT NULL COMMENT '게시글 id',
    `member_id`  INT      NOT NULL COMMENT '사용자 id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`post_id`, `member_id`),
    CONSTRAINT `fk_pl_post`   FOREIGN KEY (`post_id`)   REFERENCES `post` (`post_id`),
    CONSTRAINT `fk_pl_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 13) broker_member
-- --------------------------------------------------------
CREATE TABLE `broker_member` (
    `member_id`  INT      NOT NULL COMMENT '사용자 id',
    `broker_id`  TINYINT  NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '증권사-사용자연결 일시',
    PRIMARY KEY (`member_id`, `broker_id`),
    CONSTRAINT `fk_bm_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`),
    CONSTRAINT `fk_bm_broker` FOREIGN KEY (`broker_id`) REFERENCES `broker` (`broker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 14) ipo_broker
-- --------------------------------------------------------
CREATE TABLE `ipo_broker` (
    `ipo_broker_id` INT          NOT NULL AUTO_INCREMENT COMMENT '매핑 PK',
    `ipo_id`        INT          NOT NULL COMMENT '공모주 ID',
    `broker_id`     TINYINT      NOT NULL COMMENT '증권사 ID',
    `allocated_qty` INT          NULL     COMMENT '배정주식수',
    `predict_rate`  DECIMAL(8,2) NULL     COMMENT '예상 균등 경쟁률',
    `real_time_rate` DECIMAL(8,2) NULL    COMMENT '실시간 균등 경쟁률',
    `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`ipo_broker_id`),
    CONSTRAINT `fk_ib_ipo`    FOREIGN KEY (`ipo_id`)    REFERENCES `ipo` (`ipo_id`),
    CONSTRAINT `fk_ib_broker` FOREIGN KEY (`broker_id`) REFERENCES `broker` (`broker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 15) portfolio
-- --------------------------------------------------------
CREATE TABLE `portfolio` (
    `member_id`                INT          NOT NULL COMMENT '사용자 id',
    `total_count`              INT          NOT NULL DEFAULT 0 COMMENT '총참여횟수',
    `total_profit`             INT          NOT NULL DEFAULT 0,
    `cumulative_profit_rate`   DECIMAL(7,2) NOT NULL DEFAULT 0.00 COMMENT '전체 누적 수익률',
    `win_rate`                 DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '수익난 종목 비율',
    `total_allocated_quantity` INT          NOT NULL DEFAULT 0,
    `strategy_insight`         TEXT         NULL     COMMENT 'AI 요약 전략 분석 인사이트 요약 내용',
    `last_synced_at`           DATETIME     NULL     COMMENT '마이데이터 마지막 동기화 시간',
    PRIMARY KEY (`member_id`),
    CONSTRAINT `fk_portfolio_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 16) portfolio_detail
-- --------------------------------------------------------
CREATE TABLE `portfolio_detail` (
    `portfolio_item_id` INT      NOT NULL AUTO_INCREMENT,
    `member_id`         INT      NOT NULL COMMENT '사용자 id',
    `ipo_id`            INT      NOT NULL,
    `broker_id`         TINYINT  NOT NULL,
    `created_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`portfolio_item_id`),
    CONSTRAINT `fk_pd_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`),
    CONSTRAINT `fk_pd_ipo`    FOREIGN KEY (`ipo_id`)    REFERENCES `ipo` (`ipo_id`),
    CONSTRAINT `fk_pd_broker` FOREIGN KEY (`broker_id`) REFERENCES `broker` (`broker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 17) portfolio_monthly_stat
-- --------------------------------------------------------
CREATE TABLE `portfolio_monthly_stat` (
    `monthly_stat_id`     INT      NOT NULL AUTO_INCREMENT COMMENT '월별통계ID',
    `member_id`           INT      NOT NULL COMMENT '사용자 id',
    `stat_year`           INT      NOT NULL COMMENT '통계 연도',
    `stat_month`          TINYINT  NOT NULL COMMENT '통계 월',
    `participation_count` INT      NOT NULL DEFAULT 0 COMMENT '해당 월 참여 횟수',
    `profit_amount`       INT      NOT NULL DEFAULT 0 COMMENT '해당 월 수익금',
    `updated_at`          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '집계 갱신 시간',
    PRIMARY KEY (`monthly_stat_id`),
    CONSTRAINT `fk_pms_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 18) user_ipo (북마크)
-- --------------------------------------------------------
CREATE TABLE `user_ipo` (
    `ipo_id`     INT      NOT NULL COMMENT '공모주 id',
    `member_id`  INT      NOT NULL COMMENT '사용자 id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '북마크생성일시',
    PRIMARY KEY (`ipo_id`, `member_id`),
    CONSTRAINT `fk_ui_ipo`    FOREIGN KEY (`ipo_id`)    REFERENCES `ipo` (`ipo_id`),
    CONSTRAINT `fk_ui_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 19) token
-- --------------------------------------------------------
CREATE TABLE `token` (
    `token_id`   BIGINT       NOT NULL AUTO_INCREMENT COMMENT '토큰 PK',
    `member_id`  INT          NOT NULL COMMENT '사용자 id',
    `token`      VARCHAR(255) NOT NULL COMMENT '사용자의 토큰',
    `expired_at` DATETIME     NOT NULL COMMENT '토큰 만료일',
    PRIMARY KEY (`token_id`),
    INDEX `idx_token_member_id` (`member_id`),
    CONSTRAINT `fk_token_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 20) notification_setting
-- --------------------------------------------------------
CREATE TABLE `notification_setting` (
    `member_id`              INT      NOT NULL COMMENT '사용자 id',
    `ipo_all`                BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '전체 공모주 알림',
    `ipo_watchlist`          BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '관심 공모주 알림',
    `ipo_subscription_day`   BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '청약 당일 알림',
    `ipo_listing_day_before` BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '상장 전날 알림',
    `ipo_listing_30min_before` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '상장 30분전 알림',
    `comment`                BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '내 게시글에 달린 댓글 알림',
    `mention`                BOOLEAN  NOT NULL DEFAULT TRUE  COMMENT '댓글에서 멘션 알림',
    `updated_at`             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '설정 수정 시간',
    PRIMARY KEY (`member_id`),
    CONSTRAINT `fk_ns_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 21) member_badge
-- --------------------------------------------------------
CREATE TABLE `member_badge` (
    `member_id` INT      NOT NULL COMMENT '사용자 id',
    `badge_id`  INT      NOT NULL COMMENT '뱃지id',
    `is_earned` BOOLEAN  NOT NULL DEFAULT FALSE,
    `is_active` BOOLEAN  NOT NULL DEFAULT FALSE,
    `earned_at` DATETIME NULL,
    PRIMARY KEY (`member_id`, `badge_id`),
    CONSTRAINT `fk_mb_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`),
    CONSTRAINT `fk_mb_badge`  FOREIGN KEY (`badge_id`)  REFERENCES `badge` (`badge_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 22) ipo_analysis
-- --------------------------------------------------------
CREATE TABLE `ipo_analysis` (
    `ipo_id`          INT         NOT NULL COMMENT '공모주 id',
    `prospectus_sum`  TEXT        NULL     COMMENT 'RAG요약',
    `finance_summary` TEXT        NULL     COMMENT 'LLM 분석',
    `ai_rating`       VARCHAR(10) NULL     COMMENT 'AI추천등급(추천/보통/위험)',
    `predict_revenue` INT         NULL     COMMENT 'AI예상수익금액',
    `risk_factors`    TEXT        NULL     COMMENT 'RAG+LLM 분석',
    `created_at`      DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`ipo_id`),
    CONSTRAINT `fk_ia_ipo` FOREIGN KEY (`ipo_id`) REFERENCES `ipo` (`ipo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 23) fcm_token
-- --------------------------------------------------------
CREATE TABLE `fcm_token` (
    `member_id` INT          NOT NULL COMMENT '사용자 id',
    `token`     VARCHAR(255) NOT NULL COMMENT 'FCM 디바이스 토큰',
    PRIMARY KEY (`member_id`),
    CONSTRAINT `fk_fcm_member` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 뱃지 초기 데이터
-- --------------------------------------------------------
INSERT INTO `badge` (`badge_id`, `code`, `name`, `description`, `icon_url`) VALUES
(1, 'LIGHT_SELLER',       '빛의 매도자',      '상장 당일 1분 이내 매도',  'icon'),
(2, 'PRO_SUBSCRIBER',     '프로청약러',        '3회 이상 청약 완료',       'icon'),
(3, 'FIRST_SUBSCRIPTION', '청약 인증 완료',    '1회 이상 청약 완료',       'icon'),
(4, 'MYDATA_CONNECTED',   'MY data 연결',      'MY 데이터 연결 완료',      'icon');

-- --------------------------------------------------------
-- 알림 유형 초기 데이터
-- --------------------------------------------------------
INSERT INTO `notification_type` (`notification_type_id`, `code`, `description`) VALUES
(1, 'IPO_ALL',                '전체 공모주 알림'),
(2, 'IPO_WATCHLIST',          '관심 공모주 알림'),
(3, 'IPO_SUB_DAY',            '청약 당일 알림'),
(4, 'IPO_LIST_DAY_BEFORE',    '상장 전날 알림'),
(5, 'IPO_LIST_30MIN_BEFORE',  '상장 30분전 알림'),
(6, 'COMMENT',                '내 게시글에 달린 댓글 알림'),
(7, 'MENTION',                '댓글에서 멘션 알림');
