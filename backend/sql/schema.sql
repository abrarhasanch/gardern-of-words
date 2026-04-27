CREATE DATABASE IF NOT EXISTS digital_garden CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE digital_garden;

CREATE TABLE IF NOT EXISTS sections (
  id          VARCHAR(36)  NOT NULL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  code        VARCHAR(20)  NOT NULL UNIQUE,
  theme       ENUM('SPRING','FANTASY','NIGHT','AUTUMN') NOT NULL DEFAULT 'SPRING',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id           VARCHAR(36)  NOT NULL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(255) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,
  role         ENUM('STUDENT','ADMIN') NOT NULL DEFAULT 'STUDENT',
  section_id   VARCHAR(36)  NULL,
  flower_color VARCHAR(7)   NOT NULL DEFAULT '#e879a3',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_section FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id                    VARCHAR(36)   NOT NULL PRIMARY KEY,
  sender_id             VARCHAR(36)   NULL,
  receiver_id           VARCHAR(36)   NOT NULL,
  content               TEXT          NOT NULL,
  is_anonymous          TINYINT(1)    NOT NULL DEFAULT 0,
  is_featured           TINYINT(1)    NOT NULL DEFAULT 0,
  time_capsule_unlock_at DATETIME     NULL,
  created_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_sender   FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_messages_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reactions (
  id         VARCHAR(36) NOT NULL PRIMARY KEY,
  message_id VARCHAR(36) NOT NULL,
  user_id    VARCHAR(36) NOT NULL,
  emoji      VARCHAR(10) NOT NULL,
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reaction (message_id, user_id, emoji),
  CONSTRAINT fk_reactions_message FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
  CONSTRAINT fk_reactions_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE
);

CREATE INDEX idx_users_section    ON users(section_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_sender   ON messages(sender_id);
CREATE INDEX idx_reactions_message ON reactions(message_id);
