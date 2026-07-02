-- CreateEnum
CREATE TYPE "LetterVisibility" AS ENUM ('public', 'private');

-- CreateTable
CREATE TABLE "letters" (
    "id" UUID NOT NULL,
    "to_name" VARCHAR(150) NOT NULL,
    "body" VARCHAR(5000) NOT NULL,
    "from_name" VARCHAR(150),
    "visibility" "LetterVisibility" NOT NULL DEFAULT 'public',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "letters_pkey" PRIMARY KEY ("id")
);
