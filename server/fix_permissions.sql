-- Run this script in MySQL Workbench or your database management tool

-- Allow root to connect from localhost
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost' IDENTIFIED BY 'Ange@1312' WITH GRANT OPTION;

-- Allow root to connect from 127.0.0.1 (TCP)
GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' IDENTIFIED BY 'Ange@1312' WITH GRANT OPTION;

-- Allow root to connect from IPv6 localhost (::1)
GRANT ALL PRIVILEGES ON *.* TO 'root'@'::1' IDENTIFIED BY 'Ange@1312' WITH GRANT OPTION;

-- Apply changes
FLUSH PRIVILEGES;

-- Verify
SELECT user, host FROM mysql.user WHERE user='root';
