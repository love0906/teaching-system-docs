CREATE TABLE `diplomas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`educationRecordId` int NOT NULL,
	`certificateNumber` varchar(100) NOT NULL,
	`issueDate` timestamp NOT NULL,
	`expiryDate` timestamp,
	`fileUrl` text,
	`verificationStatus` enum('pending','verified','failed') DEFAULT 'pending',
	`verifiedAt` timestamp,
	`verificationMethod` enum('manual','xuesinwang','school_api') DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `diplomas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `education_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`school` varchar(255) NOT NULL,
	`degree` enum('high_school','associate','bachelor','master','phd') NOT NULL,
	`major` varchar(255),
	`startDate` timestamp NOT NULL,
	`endDate` timestamp,
	`gpa` decimal(3,2),
	`certificateNumber` varchar(100),
	`verificationStatus` enum('pending','verified','failed') DEFAULT 'pending',
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `education_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `diploma_student_idx` ON `diplomas` (`studentId`);--> statement-breakpoint
CREATE INDEX `diploma_status_idx` ON `diplomas` (`verificationStatus`);--> statement-breakpoint
CREATE INDEX `diploma_cert_idx` ON `diplomas` (`certificateNumber`);--> statement-breakpoint
CREATE INDEX `edu_student_idx` ON `education_records` (`studentId`);--> statement-breakpoint
CREATE INDEX `edu_status_idx` ON `education_records` (`verificationStatus`);