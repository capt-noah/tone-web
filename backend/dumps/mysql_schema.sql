-- =============================================================================
-- Tone Database Schema - MySQL 8.0 DDL
-- Generated for Noah's Portfolio Server Migration (portfolio_db / tone)
-- Charset: utf8mb4, Engine: InnoDB
-- =============================================================================

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `top_tracks`;
DROP TABLE IF EXISTS `sync_queue`;
DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `playback_states`;
DROP TABLE IF EXISTS `play_history`;
DROP TABLE IF EXISTS `listening_history`;
DROP TABLE IF EXISTS `likes`;
DROP TABLE IF EXISTS `playlist_songs`;
DROP TABLE IF EXISTS `playlists`;
DROP TABLE IF EXISTS `music_artists`;
DROP TABLE IF EXISTS `music`;
DROP TABLE IF EXISTS `albums`;
DROP TABLE IF EXISTS `artists`;
DROP TABLE IF EXISTS `users`;

-- 1. users
CREATE TABLE `users` (
  `id` VARCHAR(36) NOT NULL,
  `telegram_id` VARCHAR(64) NULL,
  `username` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `hashed_password` VARCHAR(255) NOT NULL,
  `first_name` VARCHAR(255) NULL,
  `last_name` VARCHAR(255) NULL,
  `profile_photo` VARCHAR(500) NULL,
  `joined_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_username` (`username`),
  UNIQUE KEY `idx_users_telegram_id` (`telegram_id`),
  UNIQUE KEY `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. artists
CREATE TABLE `artists` (
  `id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `bio` TEXT NULL,
  `profile_photo` VARCHAR(500) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_artists_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. albums
CREATE TABLE `albums` (
  `id` VARCHAR(36) NOT NULL,
  `artist_id` VARCHAR(36) NULL,
  `title` VARCHAR(255) NOT NULL,
  `cover_art` VARCHAR(500) NULL,
  `release_date` DATE NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_album_artist_title` (`artist_id`, `title`),
  CONSTRAINT `fk_albums_artist` FOREIGN KEY (`artist_id`) REFERENCES `artists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. music
CREATE TABLE `music` (
  `id` VARCHAR(36) NOT NULL,
  `uploader_id` VARCHAR(36) NULL,
  `album_id` VARCHAR(36) NULL,
  `audio_file_id` VARCHAR(500) NOT NULL,
  `cover_file_id` VARCHAR(500) NULL,
  `title` VARCHAR(255) NOT NULL,
  `duration_sec` INT NOT NULL,
  `mime_type` VARCHAR(100) NULL,
  `file_size` INT NOT NULL,
  `plays` INT NOT NULL DEFAULT 0,
  `uploaded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_music_album` (`album_id`),
  KEY `idx_music_uploader` (`uploader_id`),
  CONSTRAINT `fk_music_uploader` FOREIGN KEY (`uploader_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_music_album` FOREIGN KEY (`album_id`) REFERENCES `albums` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. music_artists (Many-to-Many)
CREATE TABLE `music_artists` (
  `music_id` VARCHAR(36) NOT NULL,
  `artist_id` VARCHAR(36) NOT NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`music_id`, `artist_id`),
  KEY `idx_music_artists_artist` (`artist_id`),
  CONSTRAINT `fk_ma_music` FOREIGN KEY (`music_id`) REFERENCES `music` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ma_artist` FOREIGN KEY (`artist_id`) REFERENCES `artists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. playlists
CREATE TABLE `playlists` (
  `id` VARCHAR(36) NOT NULL,
  `owner_id` VARCHAR(36) NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `is_public` TINYINT(1) NOT NULL DEFAULT 1,
  `cover_art` VARCHAR(500) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_playlist_owner` (`owner_id`),
  CONSTRAINT `fk_playlists_owner` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. playlist_songs
CREATE TABLE `playlist_songs` (
  `playlist_id` VARCHAR(36) NOT NULL,
  `song_id` VARCHAR(36) NOT NULL,
  `added_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `rank` INT NULL,
  PRIMARY KEY (`playlist_id`, `song_id`),
  KEY `idx_ps_song` (`song_id`),
  CONSTRAINT `fk_ps_playlist` FOREIGN KEY (`playlist_id`) REFERENCES `playlists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ps_song` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. likes
CREATE TABLE `likes` (
  `user_id` VARCHAR(36) NOT NULL,
  `song_id` VARCHAR(36) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `song_id`),
  KEY `idx_likes_user` (`user_id`),
  KEY `idx_likes_song` (`song_id`),
  CONSTRAINT `fk_likes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_likes_song` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. listening_history
CREATE TABLE `listening_history` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NULL,
  `song_id` VARCHAR(36) NULL,
  `played_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `duration_listened_sec` INT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lh_user` (`user_id`),
  KEY `idx_lh_song` (`song_id`),
  CONSTRAINT `fk_lh_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lh_song` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. play_history
CREATE TABLE `play_history` (
  `id` VARCHAR(36) NOT NULL,
  `song_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `played_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ph_user` (`user_id`),
  KEY `idx_ph_song` (`song_id`),
  CONSTRAINT `fk_ph_song` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ph_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. playback_states
CREATE TABLE `playback_states` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `song_id` VARCHAR(36) NULL,
  `position_ms` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_playback_states_user` (`user_id`),
  KEY `idx_ps_song_state` (`song_id`),
  CONSTRAINT `fk_ps_user_state` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ps_song_state` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. sessions
CREATE TABLE `sessions` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `expires_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sessions_user_id` (`user_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. sync_queue (Audit & Spotify Processing)
CREATE TABLE `sync_queue` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NULL,
  `source` VARCHAR(32) NOT NULL DEFAULT 'telegram',
  `file_id` VARCHAR(500) NULL,
  `cover_id` VARCHAR(500) NULL,
  `title` VARCHAR(255) NULL,
  `artist` VARCHAR(255) NULL,
  `album_title` VARCHAR(255) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'pending',
  `audio_data` LONGTEXT NULL,
  `request_id` VARCHAR(100) NULL,
  `error_message` TEXT NULL,
  `error_stack` TEXT NULL,
  `attempts` INT NOT NULL DEFAULT 0,
  `duration_ms` INT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sq_user` (`user_id`),
  KEY `idx_sq_status` (`status`),
  KEY `idx_sq_request` (`request_id`),
  CONSTRAINT `fk_sq_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. top_tracks
CREATE TABLE `top_tracks` (
  `id` VARCHAR(36) NOT NULL,
  `song_id` VARCHAR(36) NOT NULL,
  `rank` INT NOT NULL,
  `as_of` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tt_song` (`song_id`),
  CONSTRAINT `fk_tt_song` FOREIGN KEY (`song_id`) REFERENCES `music` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
