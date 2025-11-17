ALTER TABLE `stories` ADD `valence` decimal(3,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `stories` ADD `arousal` decimal(3,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `stories` ADD `dominance` decimal(3,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `stories` ADD `emotionalLabel` varchar(100);