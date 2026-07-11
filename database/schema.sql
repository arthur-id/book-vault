-- Database: libraryadmin
-- Schema redesigned & normalized

DROP DATABASE IF EXISTS libraryadmin;
CREATE DATABASE libraryadmin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE libraryadmin;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE books (
  book_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  isbn VARCHAR(20) DEFAULT NULL,
  published_year YEAR DEFAULT NULL,
  total_copies INT DEFAULT 1,
  available_copies INT DEFAULT 1,
  cover_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_title (title)
) ENGINE=InnoDB;

CREATE TABLE members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  photo_url VARCHAR(500) DEFAULT NULL,
  join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_name (name),
  INDEX idx_email (email)
) ENGINE=InnoDB;

CREATE TABLE loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  book_id INT NOT NULL,
  loan_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE DEFAULT NULL,
  status ENUM('active', 'returned', 'late', 'lost', 'damaged') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_member (member_id),
  INDEX idx_book (book_id),
  INDEX idx_dates (loan_date, due_date)
) ENGINE=InnoDB;
