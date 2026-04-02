CREATE SCHEMA `Media`;

CREATE TABLE `Media`.`movies` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` varchar(255),
  `source` varchar(255) NOT NULL,
  `language` varchar(10) DEFAULT 'en',
  `poster` varchar(255),
  `backdrop` varchar(255),
  `release_date` date,
  `vote_average` varchar(255)
);
