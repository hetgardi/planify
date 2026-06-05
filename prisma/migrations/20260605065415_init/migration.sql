-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `avatar_url` VARCHAR(255) NULL,
    `auth_provider` ENUM('EMAIL', 'GOOGLE', 'MICROSOFT') NOT NULL DEFAULT 'EMAIL',
    `auth_provider_id` VARCHAR(191) NULL,
    `password_hash` VARCHAR(255) NULL,
    `role` ENUM('SUPERADMIN', 'USER') NOT NULL DEFAULT 'USER',
    `weekly_capacity_hours` INTEGER NOT NULL DEFAULT 40,
    `is_email_verified` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `last_login_at` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
