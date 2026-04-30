-- CreateTable
CREATE TABLE `projects` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `color` VARCHAR(20) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_stories` (
    `id` VARCHAR(191) NOT NULL,
    `project_id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(20) NOT NULL,
    `title` VARCHAR(500) NOT NULL,
    `as_a` VARCHAR(500) NOT NULL,
    `i_want` TEXT NOT NULL,
    `so_that` TEXT NOT NULL,
    `context` TEXT NULL,
    `priority` ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
    `status` ENUM('TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE') NOT NULL DEFAULT 'TODO',
    `category` VARCHAR(100) NULL,
    `story_points` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `acceptance_criteria` (
    `id` VARCHAR(191) NOT NULL,
    `story_id` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `completed` BOOLEAN NOT NULL DEFAULT false,
    `order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stakeholders` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `role` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NULL,
    `color` VARCHAR(20) NULL,
    `initials` VARCHAR(5) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_stakeholders` (
    `story_id` VARCHAR(191) NOT NULL,
    `stakeholder_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`story_id`, `stakeholder_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bpm_diagrams` (
    `id` VARCHAR(191) NOT NULL,
    `story_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(255) NULL,
    `nodes` JSON NOT NULL,
    `edges` JSON NOT NULL,
    `generated` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_stories` ADD CONSTRAINT `user_stories_project_id_fkey` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `acceptance_criteria` ADD CONSTRAINT `acceptance_criteria_story_id_fkey` FOREIGN KEY (`story_id`) REFERENCES `user_stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_stakeholders` ADD CONSTRAINT `story_stakeholders_story_id_fkey` FOREIGN KEY (`story_id`) REFERENCES `user_stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_stakeholders` ADD CONSTRAINT `story_stakeholders_stakeholder_id_fkey` FOREIGN KEY (`stakeholder_id`) REFERENCES `stakeholders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bpm_diagrams` ADD CONSTRAINT `bpm_diagrams_story_id_fkey` FOREIGN KEY (`story_id`) REFERENCES `user_stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
