CREATE DATABASE IF NOT EXISTS coolhelp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE coolhelp;

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','editor','support') NOT NULL DEFAULT 'support',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enquiries (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(190) NULL,
  service VARCHAR(120) NOT NULL,
  location VARCHAR(190) NULL,
  message TEXT NOT NULL,
  status ENUM('new','contacted','in_progress','converted','closed','spam') NOT NULL DEFAULT 'new',
  priority ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
  assigned_to BIGINT UNSIGNED NULL,
  source VARCHAR(60) NOT NULL DEFAULT 'website',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_enquiry_assignee FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX idx_enquiries_status_created (status, created_at),
  INDEX idx_enquiries_phone (phone)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enquiry_notes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  enquiry_id BIGINT UNSIGNED NOT NULL,
  admin_user_id BIGINT UNSIGNED NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_note_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE,
  CONSTRAINT fk_note_user FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  short_description VARCHAR(500) NULL,
  content LONGTEXT NULL,
  image_url VARCHAR(500) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title VARCHAR(190) NULL,
  seo_description VARCHAR(320) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS articles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  excerpt VARCHAR(600) NULL,
  body LONGTEXT NULL,
  category VARCHAR(100) NULL,
  cover_image VARCHAR(500) NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  author_id BIGINT UNSIGNED NULL,
  published_at DATETIME NULL,
  seo_title VARCHAR(190) NULL,
  seo_description VARCHAR(320) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_article_author FOREIGN KEY (author_id) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX idx_articles_status_published (status, published_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  template_key VARCHAR(100) NOT NULL DEFAULT 'standard',
  intro TEXT NULL,
  content LONGTEXT NULL,
  status ENUM('draft','published') NOT NULL DEFAULT 'published',
  seo_title VARCHAR(190) NULL,
  seo_description VARCHAR(320) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(140) NOT NULL,
  service VARCHAR(120) NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text TEXT NOT NULL,
  permission_to_publish TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reviews_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value TEXT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_user_id BIGINT UNSIGNED NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NULL,
  entity_id BIGINT UNSIGNED NULL,
  details JSON NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_user FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX idx_activity_created (created_at)
) ENGINE=InnoDB;

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
('business_name','Cool Help'),
('phone','+91 96604 48255'),
('email','info@coolhelp.in'),
('whatsapp_number','919660448255'),
('service_area','Jaipur, Rajasthan'),
('business_hours','Monday - Sunday, 9:00 AM - 8:00 PM'),
('default_seo_title','Cool Help | AC Services in Jaipur'),
('default_seo_description','AC repair, installation, cleaning and HVAC support in Jaipur.');


INSERT IGNORE INTO services (title, slug, short_description, content, is_published, sort_order, seo_title, seo_description) VALUES
('VRF AC Services','vrf-ac','VRF stands for Variable Refrigerant Flow. Service enquiries for VRF air conditioning systems.','VRF stands for Variable Refrigerant Flow. Contact Cool Help for inspection, installation, maintenance and repair enquiries for VRF air conditioning systems.',1,7,'VRF AC Services | Cool Help','VRF (Variable Refrigerant Flow) air conditioning service enquiries from Cool Help.'),
('VRV AC Services','vrv-ac','VRV stands for Variable Refrigerant Volume. Service enquiries for VRV air conditioning systems.','VRV stands for Variable Refrigerant Volume. Contact Cool Help for inspection, installation, maintenance and repair enquiries for VRV air conditioning systems.',1,8,'VRV AC Services | Cool Help','VRV (Variable Refrigerant Volume) air conditioning service enquiries from Cool Help.'),
('Cassette AC Services','cassette-ac','Cassette AC stands for Ceiling Cassette Air Conditioner.','Cassette AC stands for Ceiling Cassette Air Conditioner. Contact Cool Help for inspection, installation, cleaning, repair and maintenance enquiries.',1,9,'Cassette AC Services | Cool Help','Ceiling cassette air conditioner service enquiries from Cool Help.'),
('Ductable AC Services','ductable-ac','Ductable AC refers to ducted or central air conditioning.','Ductable AC stands for ducted or central air conditioning. Contact Cool Help for inspection, installation, repair and maintenance enquiries for ducted air conditioning systems.',1,10,'Ductable AC Services | Cool Help','Ducted and central air conditioning service enquiries from Cool Help.');
