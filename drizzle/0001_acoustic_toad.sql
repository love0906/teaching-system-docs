CREATE TABLE `assignment_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assignmentId` int NOT NULL,
	`studentId` int NOT NULL,
	`content` text,
	`fileUrl` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`status` enum('submitted','graded','late') DEFAULT 'submitted',
	`score` decimal(5,2),
	`feedback` text,
	`gradedBy` int,
	`gradedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assignment_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`classId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`content` text,
	`dueDate` timestamp NOT NULL,
	`maxScore` decimal(5,2) DEFAULT '100',
	`status` enum('draft','published','closed') DEFAULT 'draft',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `class_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`classId` int NOT NULL,
	`studentId` int NOT NULL,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`status` enum('active','dropped','graduated') DEFAULT 'active',
	CONSTRAINT `class_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `class_member_unique` UNIQUE(`classId`,`studentId`)
);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`teacherId` int NOT NULL,
	`courseId` int,
	`classSize` int DEFAULT 0,
	`startDate` timestamp,
	`expectedEndDate` timestamp,
	`actualEndDate` timestamp,
	`currentStage` enum('预科','学习','项目','结业') DEFAULT '学习',
	`status` enum('active','archived') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `classes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`code` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `courses_id` PRIMARY KEY(`id`),
	CONSTRAINT `courses_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `knowledge_points` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`parentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `knowledge_points_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `question_comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`questionId` int NOT NULL,
	`userId` int NOT NULL,
	`content` text,
	`parentCommentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `question_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text,
	`type` enum('single_choice','multiple_choice','short_answer','essay') NOT NULL,
	`difficulty` enum('easy','medium','hard') DEFAULT 'medium',
	`options` json,
	`answer` text,
	`explanation` text,
	`knowledgePointId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`classId` int NOT NULL,
	`type` enum('knowledge_point','teaching','question','llm_explanation') NOT NULL,
	`targetId` int,
	`rating` int,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`education` varchar(50),
	`graduationYear` int,
	`university` varchar(255),
	`major` varchar(255),
	`certificateUrl` text,
	`xuexinnetInfo` text,
	`learningAbilityScore` decimal(3,1),
	`employmentCity` varchar(100),
	`employmentCompany` varchar(255),
	`employmentSalary` varchar(50),
	`employmentIndustry` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `student_profiles_studentId_unique` UNIQUE(`studentId`)
);
--> statement-breakpoint
CREATE INDEX `submit_assign_idx` ON `assignment_submissions` (`assignmentId`);--> statement-breakpoint
CREATE INDEX `submit_student_idx` ON `assignment_submissions` (`studentId`);--> statement-breakpoint
CREATE INDEX `submit_status_idx` ON `assignment_submissions` (`status`);--> statement-breakpoint
CREATE INDEX `assign_class_idx` ON `assignments` (`classId`);--> statement-breakpoint
CREATE INDEX `assign_createdBy_idx` ON `assignments` (`createdBy`);--> statement-breakpoint
CREATE INDEX `member_class_idx` ON `class_members` (`classId`);--> statement-breakpoint
CREATE INDEX `member_student_idx` ON `class_members` (`studentId`);--> statement-breakpoint
CREATE INDEX `class_teacher_idx` ON `classes` (`teacherId`);--> statement-breakpoint
CREATE INDEX `class_status_idx` ON `classes` (`status`);--> statement-breakpoint
CREATE INDEX `kp_course_idx` ON `knowledge_points` (`courseId`);--> statement-breakpoint
CREATE INDEX `comment_question_idx` ON `question_comments` (`questionId`);--> statement-breakpoint
CREATE INDEX `comment_user_idx` ON `question_comments` (`userId`);--> statement-breakpoint
CREATE INDEX `question_course_idx` ON `questions` (`courseId`);--> statement-breakpoint
CREATE INDEX `question_difficulty_idx` ON `questions` (`difficulty`);--> statement-breakpoint
CREATE INDEX `feedback_student_idx` ON `student_feedback` (`studentId`);--> statement-breakpoint
CREATE INDEX `feedback_class_idx` ON `student_feedback` (`classId`);--> statement-breakpoint
CREATE INDEX `profile_student_idx` ON `student_profiles` (`studentId`);