-- TruePayID Database Schema
-- MySQL 8.0+

-- Drop existing tables if recreating
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS email_logs;
DROP TABLE IF EXISTS tokenized_intents;
DROP TABLE IF EXISTS fraud_reports;
DROP TABLE IF EXISTS transaction_history;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS trusted_locations;
DROP TABLE IF EXISTS user_preferences;
DROP TABLE IF EXISTS auth_tokens;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    upi_id VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    trust_score DECIMAL(5,2) DEFAULT 50.00,
    account_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    profile_picture_url VARCHAR(500),
    guardian_mode BOOLEAN DEFAULT FALSE,
    guardian_email VARCHAR(255),
    elderly_mode BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_upi_id (upi_id),
    INDEX idx_phone (phone),
    INDEX idx_email (email),
    INDEX idx_trust_score (trust_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Authentication tokens (JWT refresh tokens, OTP)
CREATE TABLE auth_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token_type ENUM('refresh', 'otp', 'email_verification') NOT NULL,
    token_value VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_token (user_id, token_type),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User preferences
CREATE TABLE user_preferences (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE NOT NULL,
    theme ENUM('light', 'dark') DEFAULT 'light',
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT TRUE,
    safe_mode BOOLEAN DEFAULT FALSE,
    location_tracking BOOLEAN DEFAULT TRUE,
    transaction_limit DECIMAL(10,2) DEFAULT 10000.00,
    require_token_above DECIMAL(10,2) DEFAULT 5000.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trusted locations (city-level only for privacy)
CREATE TABLE trusted_locations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_location (user_id, city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transactions
CREATE TABLE transactions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    transaction_uuid VARCHAR(36) UNIQUE NOT NULL,
    sender_upi VARCHAR(255) NOT NULL,
    receiver_upi VARCHAR(255) NOT NULL,
    sender_id BIGINT,
    receiver_id BIGINT,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('initiated', 'pending', 'completed', 'cancelled', 'denied', 'flagged') DEFAULT 'initiated',
    risk_level ENUM('low', 'medium', 'high', 'critical') DEFAULT 'low',
    risk_score DECIMAL(5,2) DEFAULT 0.00,
    sender_city VARCHAR(100),
    receiver_city VARCHAR(100),
    location_match BOOLEAN DEFAULT TRUE,
    ai_prediction VARCHAR(50),
    ai_confidence DECIMAL(5,2),
    notes TEXT,
    purpose VARCHAR(255),
    initiated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_sender (sender_upi, initiated_at),
    INDEX idx_receiver (receiver_upi, initiated_at),
    INDEX idx_status (status),
    INDEX idx_risk (risk_level),
    INDEX idx_uuid (transaction_uuid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transaction history (detailed logs)
CREATE TABLE transaction_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    transaction_id BIGINT NOT NULL,
    action ENUM('created', 'risk_calculated', 'token_generated', 'approved', 'denied', 'completed', 'cancelled') NOT NULL,
    actor_id BIGINT,
    details JSON,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_transaction (transaction_id, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tokenized intents (delayed settlement mechanism)
CREATE TABLE tokenized_intents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    transaction_id BIGINT UNIQUE NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    countdown_seconds INT DEFAULT 300,
    expires_at TIMESTAMP NOT NULL,
    is_denied BOOLEAN DEFAULT FALSE,
    is_completed BOOLEAN DEFAULT FALSE,
    denied_at TIMESTAMP NULL,
    denied_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (denied_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_token (token),
    INDEX idx_expires (expires_at),
    INDEX idx_sender (sender_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fraud reports
CREATE TABLE fraud_reports (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    reporter_id BIGINT NOT NULL,
    reported_upi VARCHAR(255) NOT NULL,
    reported_user_id BIGINT,
    transaction_id BIGINT,
    fraud_type ENUM('phishing', 'fake_account', 'wrong_identity', 'unauthorized', 'other') NOT NULL,
    description TEXT NOT NULL,
    evidence_urls JSON,
    status ENUM('pending', 'investigating', 'confirmed', 'dismissed') DEFAULT 'pending',
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL,
    INDEX idx_reported_upi (reported_upi),
    INDEX idx_status (status),
    INDEX idx_reporter (reporter_id, reported_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Email logs
CREATE TABLE email_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    recipient_email VARCHAR(255) NOT NULL,
    email_type VARCHAR(100) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    status ENUM('queued', 'sent', 'failed', 'bounced') DEFAULT 'queued',
    sent_at TIMESTAMP NULL,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_email (user_id, email_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs (encrypted sensitive operations)
CREATE TABLE audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id BIGINT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    details_encrypted TEXT,
    risk_level ENUM('info', 'warning', 'critical') DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_action (user_id, action, created_at),
    INDEX idx_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data for testing
INSERT INTO users (upi_id, phone, email, full_name, password_hash, is_verified, trust_score) VALUES
('john@okaxis', '+919876543210', 'john@example.com', 'John Doe', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYq7ZKJ7Fbu', TRUE, 85.50),
('jane@paytm', '+919876543211', 'jane@example.com', 'Jane Smith', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYq7ZKJ7Fbu', TRUE, 92.30);

-- Insert default preferences for sample users
INSERT INTO user_preferences (user_id, theme, safe_mode) VALUES
(1, 'light', FALSE),
(2, 'dark', TRUE);