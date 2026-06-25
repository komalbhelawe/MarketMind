CREATE TABLE `agent_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`agentName` varchar(100) NOT NULL,
	`status` enum('pending','running','success','retry','failed') NOT NULL DEFAULT 'pending',
	`startedAt` timestamp,
	`completedAt` timestamp,
	`tokensUsed` int DEFAULT 0,
	`sourcesFound` int DEFAULT 0,
	`confidenceScore` decimal(3,2),
	`output` longtext,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agent_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`alertType` enum('price','earnings','filing','news','sentiment') NOT NULL,
	`condition` varchar(100),
	`threshold` decimal(10,2),
	`notificationChannels` json,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `api_usage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`endpoint` varchar(255) NOT NULL,
	`method` varchar(10) NOT NULL,
	`tokensUsed` int DEFAULT 0,
	`costUsd` decimal(8,4) DEFAULT 0,
	`statusCode` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_usage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`action` varchar(255) NOT NULL,
	`resourceType` varchar(100),
	`resourceId` int,
	`details` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `citations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`documentId` int NOT NULL,
	`claimText` text NOT NULL,
	`sourceText` longtext NOT NULL,
	`sourceUrl` text,
	`paragraph` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `citations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int,
	`title` text NOT NULL,
	`content` longtext NOT NULL,
	`source` varchar(255) NOT NULL,
	`sourceUrl` text,
	`documentType` enum('news','filing','earnings_call','press_release','research') NOT NULL,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `embeddings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int,
	`reportId` int,
	`chunkText` longtext NOT NULL,
	`embeddingVector` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `embeddings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portfolio_holdings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`portfolioId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`quantity` decimal(15,4) NOT NULL,
	`entryPrice` decimal(10,2) NOT NULL,
	`currentPrice` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portfolio_holdings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portfolios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portfolios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `research_diffs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`reportId1` int NOT NULL,
	`reportId2` int NOT NULL,
	`thesisChange` text,
	`confidenceChange` varchar(50),
	`keyDifferences` longtext,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `research_diffs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `research_jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`topic` text,
	`status` enum('pending','running','completed','failed') NOT NULL DEFAULT 'pending',
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `research_jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `research_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`userId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`executiveSummary` longtext,
	`investmentThesis` longtext,
	`keyCatalysts` longtext,
	`risks` longtext,
	`financialHealth` longtext,
	`valuationSnapshot` longtext,
	`technicalAnalysis` longtext,
	`sentimentAnalysis` longtext,
	`industryAnalysis` longtext,
	`competitivePosition` longtext,
	`regulatoryConcerns` longtext,
	`earningsOverview` longtext,
	`bullCase` longtext,
	`bearCase` longtext,
	`confidenceScore` enum('Strong','Moderate','Weak') NOT NULL,
	`reportMarkdown` longtext,
	`reportPdf` text,
	`shareableLink` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `research_reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `research_reports_shareableLink_unique` UNIQUE(`shareableLink`)
);
--> statement-breakpoint
CREATE TABLE `watchlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`symbols` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `watchlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);