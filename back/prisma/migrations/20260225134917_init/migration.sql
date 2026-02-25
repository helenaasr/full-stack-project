-- CreateTable
CREATE TABLE `Resposta` (
    `id` VARCHAR(191) NOT NULL,
    `idade` INTEGER NOT NULL,
    `musica` TEXT NOT NULL,
    `jogos` TEXT NOT NULL,
    `series` TEXT NOT NULL,
    `filmes` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
