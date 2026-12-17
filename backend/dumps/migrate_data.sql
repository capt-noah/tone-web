-- Tone Data Migration: PostgreSQL to MySQL
SET FOREIGN_KEY_CHECKS = 0;

-- Data for users (2 rows)
INSERT INTO `users` (`id`, `telegram_id`, `username`, `hashed_password`, `first_name`, `last_name`, `profile_photo`, `joined_at`, `email`) VALUES ('f8197065-b563-4fa0-87fb-410ae72da736', NULL, 'mr_tester', '$2b$10$m0Xy6jOUM92.mE7.0J4i/uZpN6EbRnR57cwOYM02WOmZhFEAeJInG', 'Mr', 'Tester', NULL, '2026-04-24 10:52:16', 'tester@gmail.com');
INSERT INTO `users` (`id`, `telegram_id`, `username`, `hashed_password`, `first_name`, `last_name`, `profile_photo`, `joined_at`, `email`) VALUES ('dbc5a100-d300-445c-a319-776ac22293fc', '391514227', 'capt_noah', '$2b$10$oupDbDrQ8W71O7gMDGNBS.zxoG/HCnPPqV6dVOJ.ds06TSPsq1pX6', 'Noah', 'Tesfaye', '/media/AgACAgQAAxUAAWrt9go4LGoh8DQfNGej--jTX31IAAIvqDEbcwhWF18_QHdxCyJOAQADAgADYwADPQQ', '2026-04-19 14:42:00', 'noahte2020@gmail.com');

-- Data for artists (3 rows)
INSERT INTO `artists` (`id`, `name`, `bio`, `profile_photo`, `created_at`) VALUES ('c8ff6b13-43d5-4e3f-b289-8485e861e21e', 'Alex Jean', NULL, NULL, '2026-11-06 16:52:53');
INSERT INTO `artists` (`id`, `name`, `bio`, `profile_photo`, `created_at`) VALUES ('3acb108b-0959-4399-89ea-555795cdd7f0', 'Sondae', NULL, NULL, '2026-11-06 17:00:03');
INSERT INTO `artists` (`id`, `name`, `bio`, `profile_photo`, `created_at`) VALUES ('dd8bfb96-d4a0-41c9-890d-d692e19d8230', 'Rick Astley', NULL, NULL, '2026-11-09 03:57:26');

-- Data for albums (5 rows)
INSERT INTO `albums` (`id`, `artist_id`, `title`, `cover_art`, `release_date`, `created_at`) VALUES ('e6b09ceb-7b77-411f-996c-de8d7cff4a44', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 'Forever in Faith', NULL, NULL, '2026-11-06 16:52:53');
INSERT INTO `albums` (`id`, `artist_id`, `title`, `cover_art`, `release_date`, `created_at`) VALUES ('2e66bc54-b063-4f90-8ea1-91dd97a0ec92', '3acb108b-0959-4399-89ea-555795cdd7f0', 'Air I Breathe', NULL, NULL, '2026-11-06 17:00:03');
INSERT INTO `albums` (`id`, `artist_id`, `title`, `cover_art`, `release_date`, `created_at`) VALUES ('12e3a3ec-04ee-49be-acdd-7f5a026b615c', 'dd8bfb96-d4a0-41c9-890d-d692e19d8230', 'The Best of Me', NULL, NULL, '2026-11-09 03:57:27');
INSERT INTO `albums` (`id`, `artist_id`, `title`, `cover_art`, `release_date`, `created_at`) VALUES ('5f507a14-61b5-4da8-a497-0d7948fb5a27', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 'THEE AUTHORS BALLAD', NULL, NULL, '2026-11-09 05:56:20');
INSERT INTO `albums` (`id`, `artist_id`, `title`, `cover_art`, `release_date`, `created_at`) VALUES ('dad49e7f-6b54-4dd5-b80e-f6d592ba9efe', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 'Stand Firm, You\'ll Win', NULL, NULL, '2026-11-09 05:56:40');

-- Data for music (4 rows)
INSERT INTO `music` (`id`, `uploader_id`, `album_id`, `audio_file_id`, `cover_file_id`, `title`, `duration_sec`, `mime_type`, `file_size`, `uploaded_at`, `plays`) VALUES ('ed945904-1424-4d2a-adbc-d4a745028232', 'dbc5a100-d300-445c-a319-776ac22293fc', 'e6b09ceb-7b77-411f-996c-de8d7cff4a44', 'CQACAgQAAxkDAAMPau4F5IEnRXeliaWCLzT3saVOogEAAo4gAAKBe3FTDgTVEb8xz4s9BA', NULL, 'Forever in Faith', 131, 'audio/mpeg', 2262116, '2026-11-06 16:52:54', 0);
INSERT INTO `music` (`id`, `uploader_id`, `album_id`, `audio_file_id`, `cover_file_id`, `title`, `duration_sec`, `mime_type`, `file_size`, `uploaded_at`, `plays`) VALUES ('68d26bfe-3b8d-4589-80ff-ca7287265529', 'dbc5a100-d300-445c-a319-776ac22293fc', '2e66bc54-b063-4f90-8ea1-91dd97a0ec92', 'CQACAgQAAxkDAAMQau4Hkta-o4ImxyJdJ9qUkxJEpSoAApMgAAKBe3FTm2NCyaq8BjA9BA', NULL, 'Air I Breathe', 162, 'audio/mpeg', 2668909, '2026-11-06 17:00:04', 0);
INSERT INTO `music` (`id`, `uploader_id`, `album_id`, `audio_file_id`, `cover_file_id`, `title`, `duration_sec`, `mime_type`, `file_size`, `uploaded_at`, `plays`) VALUES ('a815ae04-5b95-4e63-8040-6001dffb7158', 'dbc5a100-d300-445c-a319-776ac22293fc', '5f507a14-61b5-4da8-a497-0d7948fb5a27', 'CQACAgQAAxkDAAMRavFggqwwx7eNpisWDwdyOALlWoEAAsYeAALYMohTMbhLFhnBIc09BA', NULL, 'In My Bag', 133, 'audio/mpeg', 2406370, '2026-11-09 05:56:20', 0);
INSERT INTO `music` (`id`, `uploader_id`, `album_id`, `audio_file_id`, `cover_file_id`, `title`, `duration_sec`, `mime_type`, `file_size`, `uploaded_at`, `plays`) VALUES ('55ef9adf-b602-4b44-8cae-768e914d75d9', 'dbc5a100-d300-445c-a319-776ac22293fc', 'dad49e7f-6b54-4dd5-b80e-f6d592ba9efe', 'CQACAgQAAxkDAAMSavFglyaQlZdq5lfP81v95mH2oi0AAsceAALYMohT6J7vmkJ7E4k9BA', NULL, 'Stand Firm, You\'ll Win', 155, 'audio/mpeg', 2778910, '2026-11-09 05:56:40', 0);

-- Data for music_artists (4 rows)
INSERT INTO `music_artists` (`music_id`, `artist_id`, `is_primary`) VALUES ('ed945904-1424-4d2a-adbc-d4a745028232', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 1);
INSERT INTO `music_artists` (`music_id`, `artist_id`, `is_primary`) VALUES ('68d26bfe-3b8d-4589-80ff-ca7287265529', '3acb108b-0959-4399-89ea-555795cdd7f0', 1);
INSERT INTO `music_artists` (`music_id`, `artist_id`, `is_primary`) VALUES ('a815ae04-5b95-4e63-8040-6001dffb7158', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 1);
INSERT INTO `music_artists` (`music_id`, `artist_id`, `is_primary`) VALUES ('55ef9adf-b602-4b44-8cae-768e914d75d9', 'c8ff6b13-43d5-4e3f-b289-8485e861e21e', 1);

-- Data for sessions (9 rows)
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('04f27299-6518-46d5-8fe6-17ffef8d1392', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-11-15 19:24:14', '2026-10-16 19:24:14');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('f1963b7a-2633-4af0-ac86-2595b6f9fde0', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-04 19:51:09', '2026-11-04 19:51:09');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('6a858cbc-8ae3-422b-9fe0-c30cb39c6ee6', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-05 05:36:53', '2026-11-05 05:36:53');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('00027c87-73d3-4016-a4a8-efbca4dbff3f', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-05 15:08:57', '2026-11-05 15:08:57');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('5270653c-dd65-43c8-9407-3169be957892', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-05 15:17:31', '2026-11-05 15:17:31');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('a9b0db28-2e0e-4d88-ba6d-88d2b7269254', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-06 13:40:48', '2026-11-06 13:40:48');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('87c9270c-444f-4381-a748-a11d2f084ce9', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-06 14:59:26', '2026-11-06 14:59:26');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('0972b91d-77db-4e9c-b58b-396afee56996', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-06 15:39:50', '2026-11-06 15:39:50');
INSERT INTO `sessions` (`id`, `user_id`, `expires_at`, `created_at`) VALUES ('ea778271-cee9-47de-b45b-c620b8f81514', 'dbc5a100-d300-445c-a319-776ac22293fc', '2026-12-06 16:24:39', '2026-11-06 16:24:39');

SET FOREIGN_KEY_CHECKS = 1;
