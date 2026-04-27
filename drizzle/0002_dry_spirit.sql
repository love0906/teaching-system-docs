CREATE TABLE `feedback_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`classId` int NOT NULL,
	`type` enum('knowledge_point','teaching','question','overall') NOT NULL,
	`targetId` int,
	`totalFeedback` int DEFAULT 0,
	`avgRating` decimal(3,2) DEFAULT 0,
	`ratingDistribution` json,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feedback_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `teacher_evaluations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`teacherId` int NOT NULL,
	`studentId` int NOT NULL,
	`classId` int NOT NULL,
	`participationScore` int,
	`understandingScore` int,
	`progressScore` int,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `teacher_evaluations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `stats_class_idx` ON `feedback_stats` (`classId`);--> statement-breakpoint
CREATE INDEX `stats_type_idx` ON `feedback_stats` (`type`);--> statement-breakpoint
CREATE INDEX `eval_teacher_idx` ON `teacher_evaluations` (`teacherId`);--> statement-breakpoint
CREATE INDEX `eval_student_idx` ON `teacher_evaluations` (`studentId`);--> statement-breakpoint
CREATE INDEX `eval_class_idx` ON `teacher_evaluations` (`classId`);