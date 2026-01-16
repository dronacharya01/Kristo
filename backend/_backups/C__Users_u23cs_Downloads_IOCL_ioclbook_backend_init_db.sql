CREATE DATABASE IF NOT EXISTS iocl_room_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE iocl_room_booking;

-- employee table (used by auth/bookings)
CREATE TABLE IF NOT EXISTS employee (
  employee_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  dept_code VARCHAR(50),
  role VARCHAR(50) DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- rooms table (used by joins)
CREATE TABLE IF NOT EXISTS rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_name VARCHAR(255) NOT NULL,
  capacity INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- bookings table expected by the app
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  room_id INT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  purpose VARCHAR(500),
  attendees INT DEFAULT 1,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_room_time (room_id, start_time, end_time),
  CONSTRAINT fk_bookings_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- optional seed data (safe to run multiple times)
INSERT INTO rooms (room_name, capacity)
  SELECT 'Conference A', 12 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE room_name = 'Conference A');

INSERT INTO rooms (room_name, capacity)
  SELECT 'Conference B', 8 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE room_name = 'Conference B');
