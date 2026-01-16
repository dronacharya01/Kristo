-- ===============================
-- DROP DATABASE (DEV ONLY)
-- ===============================
DROP DATABASE IF EXISTS iocl_room_booking;

-- ===============================
-- CREATE DATABASE
-- ===============================
CREATE DATABASE iocl_room_booking
CHARACTER SET utf8mb4
COLLATE utf8mb4_general_ci;

USE iocl_room_booking;

-- ===============================
-- EMPLOYEE TABLE (VARCHAR ID)
-- ===============================
CREATE TABLE employee (
  employee_id VARCHAR(20) PRIMARY KEY,      -- ✅ VARCHAR ID
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  dept_code VARCHAR(50),
  role ENUM('employee','admin') DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ===============================
-- ROOMS TABLE
-- ===============================
CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_name VARCHAR(255) NOT NULL UNIQUE,
  capacity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ===============================
-- BOOKINGS TABLE (VARCHAR FK)
-- ===============================
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL,          -- ✅ VARCHAR FK
  room_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  purpose VARCHAR(500) NOT NULL,
  attendees INT NOT NULL DEFAULT 1,
  status ENUM('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_room_time (room_id, start_time, end_time),

  CONSTRAINT fk_bookings_employee
    FOREIGN KEY (employee_id)
    REFERENCES employee(employee_id)
    ON DELETE CASCADE,

  CONSTRAINT fk_bookings_room
    FOREIGN KEY (room_id)
    REFERENCES rooms(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ===============================
-- SEED ROOMS
-- ===============================
INSERT INTO rooms (room_name, capacity) VALUES
('Training Hall', 500),
('Gyan Kaksh', 1000),
('IS Conference Room', 2000),
('HR Conference Room', 1500),
('Community Hall', 100);

-- ===============================
-- OPTIONAL: SAMPLE EMPLOYEES
-- ===============================
INSERT INTO employee (employee_id, name, email, password, dept_code, role)
VALUES
('EMP001', 'Admin User', 'admin@iocl.com', 'admin123', 'ADMIN', 'admin');
