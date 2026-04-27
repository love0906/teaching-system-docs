CREATE TABLE `ai_recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`recommendationType` enum('question','learning_path','resource','exercise') NOT NULL,
	`targetId` int,
	`targetTitle` varchar(255),
	`targetDescription` text,
	`reason` text,
	`priority` enum('low','medium','high') DEFAULT 'medium',
	`status` enum('pending','viewed','completed','dismissed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`viewedAt` timestamp,
	`completedAt` timestamp,
	CONSTRAINT `ai_recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `conversation_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`conversationId` varchar(64) NOT NULL,
	`message` text NOT NULL,
	`response` text,
	`extractedKeywords` json,
	`messageType` enum('question','feedback','clarification') DEFAULT 'question',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `conversation_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `push_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`recommendationId` int NOT NULL,
	`pushMethod` enum('notification','email','in_app') DEFAULT 'in_app',
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`viewedAt` timestamp,
	`clickedAt` timestamp,
	`isViewed` boolean DEFAULT false,
	`isClicked` boolean DEFAULT false,
	CONSTRAINT `push_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `push_rule_configs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`pushFrequency` enum('daily','twice_daily','weekly','on_demand') DEFAULT 'daily',
	`pushTime` varchar(5),
	`maxRecommendationsPerDay` int DEFAULT 3,
	`enabledRecommendationTypes` json,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `push_rule_configs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendation_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recommendationId` int NOT NULL,
	`studentId` int NOT NULL,
	`helpful` boolean NOT NULL,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recommendation_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_knowledge_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`knowledgePointId` int NOT NULL,
	`masteryScore` decimal(3,2) DEFAULT '0',
	`attemptCount` int DEFAULT 0,
	`correctCount` int DEFAULT 0,
	`lastAttemptDate` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_knowledge_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `student_knowledge_unique` UNIQUE(`studentId`,`knowledgePointId`)
);
--> statement-breakpoint
CREATE INDEX `rec_student_idx` ON `ai_recommendations` (`studentId`);--> statement-breakpoint
CREATE INDEX `rec_status_idx` ON `ai_recommendations` (`status`);--> statement-breakpoint
CREATE INDEX `rec_created_idx` ON `ai_recommendations` (`createdAt`);--> statement-breakpoint
CREATE INDEX `conv_student_idx` ON `conversation_history` (`studentId`);--> statement-breakpoint
CREATE INDEX `conv_id_idx` ON `conversation_history` (`conversationId`);--> statement-breakpoint
CREATE INDEX `push_student_idx` ON `push_history` (`studentId`);--> statement-breakpoint
CREATE INDEX `push_rec_idx` ON `push_history` (`recommendationId`);--> statement-breakpoint
CREATE INDEX `push_sent_idx` ON `push_history` (`sentAt`);--> statement-breakpoint
CREATE INDEX `config_student_idx` ON `push_rule_configs` (`studentId`);--> statement-breakpoint
CREATE INDEX `feedback_rec_idx` ON `recommendation_feedback` (`recommendationId`);--> statement-breakpoint
CREATE INDEX `feedback_student_idx` ON `recommendation_feedback` (`studentId`);--> statement-breakpoint
CREATE INDEX `progress_student_idx` ON `student_knowledge_progress` (`studentId`);--> statement-breakpoint
CREATE INDEX `progress_knowledge_idx` ON `student_knowledge_progress` (`knowledgePointId`);