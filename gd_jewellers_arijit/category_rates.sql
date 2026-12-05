-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 03, 2026 at 10:52 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `gd-jewellers`
--

-- --------------------------------------------------------

--
-- Table structure for table `category_rates`
--

CREATE TABLE `category_rates` (
  `Rate_Id` int(11) NOT NULL,
  `Category_Id` varchar(255) NOT NULL,
  `Rate_Per_Gram` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `category_rates`
--

INSERT INTO `category_rates` (`Rate_Id`, `Category_Id`, `Rate_Per_Gram`, `created_at`, `updated_at`) VALUES
(1, 'CAT072', 12700.00, '2026-12-02 07:56:47', '2026-12-02 07:56:47'),
(2, 'CAT072', 12744.00, '2026-12-02 08:04:10', '2026-12-02 08:04:10'),
(3, 'CAT074', 0.00, '2026-12-02 11:47:43', '2026-12-02 11:47:43'),
(4, 'CAT075', 5000.00, '2026-12-03 09:44:30', '2026-12-03 09:44:30');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `category_rates`
--
ALTER TABLE `category_rates`
  ADD PRIMARY KEY (`Rate_Id`),
  ADD KEY `idx_category_id` (`Category_Id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `category_rates`
--
ALTER TABLE `category_rates`
  MODIFY `Rate_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `category_rates`
--
ALTER TABLE `category_rates`
  ADD CONSTRAINT `fk_category_rates_category` FOREIGN KEY (`Category_Id`) REFERENCES `add_category` (`Category_Id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
